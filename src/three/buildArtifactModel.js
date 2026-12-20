import * as THREE from 'three';

function loadTexture(loader, url, renderer) {
  return new Promise((resolve) => {
    loader.load(
      encodeURI(url),
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        if (renderer) {
          tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        }
        resolve(tex);
      },
      undefined,
      () => resolve(null)
    );
  });
}

function createBrassMaterial(roughness = 0.32, metalness = 0.85) {
  return new THREE.MeshStandardMaterial({
    color: 0xd4a853,
    roughness,
    metalness
  });
}

function createWoodMaterial() {
  return new THREE.MeshStandardMaterial({
    color: 0x2b1b12,
    roughness: 0.55,
    metalness: 0.12
  });
}

function createPedestal(radius = 1.65) {
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.08, 0.22, 48),
    new THREE.MeshStandardMaterial({ color: 0x181310, roughness: 0.65, metalness: 0.2 })
  );
  base.position.y = -1.65;
  base.receiveShadow = true;

  const brassRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.99, 0.02, 16, 64),
    createBrassMaterial(0.28, 0.9)
  );
  brassRing.rotation.x = Math.PI / 2;
  brassRing.position.y = -1.54;

  group.add(base, brassRing);
  return group;
}

async function buildFramedPhotoModel(artifact, loader, renderer) {
  const group = new THREE.Group();
  const tex = await loadTexture(loader, artifact.primaryTexture, renderer);
  const img = tex?.image;
  const aspect = img && img.height ? img.width / img.height : 0.75;

  const photoH = 2.3;
  const photoW = photoH * aspect;

  // Photo plane (untouched 2D image)
  const photoGeo = new THREE.PlaneGeometry(photoW, photoH);
  const photoMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.45,
    metalness: 0.02
  });
  const photoMesh = new THREE.Mesh(photoGeo, photoMat);
  photoMesh.position.z = 0.055;
  photoMesh.castShadow = true;

  // Cream acid-free matboard
  const matW = photoW + 0.28;
  const matH = photoH + 0.28;
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(matW, matH, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xf1e8d8, roughness: 0.85 })
  );
  matMesh.position.z = 0.025;

  // Outer teak & brass museum frame
  const frameW = matW + 0.22;
  const frameH = matH + 0.22;
  const frameMesh = new THREE.Mesh(
    new THREE.BoxGeometry(frameW, frameH, 0.1),
    createWoodMaterial()
  );
  frameMesh.position.z = -0.02;
  frameMesh.castShadow = true;

  // Brass inner trim
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(matW + 0.05, matH + 0.05, 0.06),
    createBrassMaterial(0.3, 0.88)
  );
  trim.position.z = 0.01;

  // Protective glass subtle sheen
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(matW, matH),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
      roughness: 0.08,
      metalness: 0.0,
      reflectivity: 0.9
    })
  );
  glass.position.z = 0.068;

  // Rear easel stand
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.8, 0.06),
    createBrassMaterial(0.4, 0.75)
  );
  stand.position.set(0, -0.35, -0.42);
  stand.rotation.x = 0.38;

  const frameAssembly = new THREE.Group();
  frameAssembly.add(frameMesh, trim, matMesh, photoMesh, glass, stand);
  frameAssembly.position.y = -0.05;
  frameAssembly.rotation.x = -0.06;

  group.add(frameAssembly, createPedestal(1.55));
  return { group };
}

async function buildDrapedTextileModel(artifact, loader, renderer) {
  const group = new THREE.Group();
  const tex = await loadTexture(loader, artifact.primaryTexture, renderer);
  const img = tex?.image;
  const aspect = img && img.height ? img.width / img.height : 0.75;

  const h = 2.55;
  const w = h * aspect;

  // Gently curved 3D textile panel (preserves center proportions & clarity)
  const geo = new THREE.PlaneGeometry(w, h, 32, 32);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (w * 0.5);
    const ny = y / (h * 0.5);
    // Gentle 3D drape curve
    const z = Math.cos(nx * 1.35) * 0.14 + Math.sin(ny * 2.2) * 0.03;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();

  const clothMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.DoubleSide
  });
  const clothMesh = new THREE.Mesh(geo, clothMat);
  clothMesh.position.y = 0.02;
  clothMesh.castShadow = true;

  // Backing museum board with subtle gold edge
  const backGeo = geo.clone();
  const backMesh = new THREE.Mesh(
    backGeo,
    new THREE.MeshStandardMaterial({
      color: 0x1e1814,
      roughness: 0.85,
      side: THREE.BackSide
    })
  );
  backMesh.position.set(0, 0.02, -0.025);

  // Brass top hanger bar & stand pole
  const topBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, w + 0.25, 24),
    createBrassMaterial(0.28, 0.9)
  );
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, h / 2 + 0.07, 0.06);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 2.9, 20),
    createBrassMaterial(0.35, 0.85)
  );
  pole.position.set(0, -0.1, -0.12);

  // Optional secondary detail weave swatch floating beside
  if (artifact.detailTexture) {
    const detailTex = await loadTexture(loader, artifact.detailTexture, renderer);
    if (detailTex) {
      const swatch = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.75, 0.04),
        [
          createBrassMaterial(),
          createBrassMaterial(),
          createBrassMaterial(),
          createBrassMaterial(),
          new THREE.MeshStandardMaterial({ map: detailTex, roughness: 0.6 }),
          createWoodMaterial()
        ]
      );
      swatch.position.set(w * 0.5 + 0.58, -0.55, 0.22);
      swatch.rotation.y = -0.35;
      swatch.castShadow = true;
      group.add(swatch);
    }
  }

  group.add(clothMesh, backMesh, topBar, pole, createPedestal(1.65));
  return { group };
}

async function buildArchivalStripModel(artifact, loader, renderer) {
  const group = new THREE.Group();
  const tex = await loadTexture(loader, artifact.primaryTexture, renderer);
  const img = tex?.image;
  const aspect = img && img.height ? img.width / img.height : 0.48;

  const h = 2.75;
  const w = h * aspect;

  // Acid-free archival backing board
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xf4ecdd, roughness: 0.9 })
  );
  board.castShadow = true;

  // Untouched 2D 3-photo strip
  const photo = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 })
  );
  photo.position.z = 0.036;

  // Protective acid-free sleeve sheen
  const sleeve = new THREE.Mesh(
    new THREE.PlaneGeometry(w + 0.16, h + 0.16),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.09,
      roughness: 0.12
    })
  );
  sleeve.position.z = 0.045;

  // 4 Brass archival corner mounts
  const cornerMat = createBrassMaterial(0.25, 0.9);
  const corners = [
    [-w / 2 - 0.08, h / 2 + 0.08],
    [w / 2 + 0.08, h / 2 + 0.08],
    [-w / 2 - 0.08, -h / 2 - 0.08],
    [w / 2 + 0.08, -h / 2 - 0.08]
  ];
  corners.forEach(([cx, cy]) => {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.09, 16), cornerMat);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(cx, cy, 0.01);
    group.add(pin);
  });

  const assembly = new THREE.Group();
  assembly.add(board, photo, sleeve);
  assembly.rotation.x = -0.07;

  group.add(assembly, createPedestal(1.5));
  return { group };
}

async function buildWeddingCardModel(artifact, loader, renderer) {
  const group = new THREE.Group();
  const [frontTex, openTex, innerTex, backTex] = await Promise.all([
    loadTexture(loader, artifact.primaryTexture, renderer),
    loadTexture(loader, artifact.openTexture, renderer),
    loadTexture(loader, artifact.innerTexture, renderer),
    loadTexture(loader, artifact.backTexture, renderer)
  ]);

  const cardW = 2.6;
  const cardH = 1.25;
  const edgeMat = new THREE.MeshStandardMaterial({ color: 0xefe7d8, roughness: 0.8 });

  // Main card base (front shows openTex with S. Muniandy & T. Vasantha Devi; back shows Dinesh Printing Press)
  const baseBody = new THREE.Mesh(
    new THREE.BoxGeometry(cardW, cardH, 0.04),
    [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      new THREE.MeshStandardMaterial({ map: openTex || frontTex, roughness: 0.72 }),
      new THREE.MeshStandardMaterial({ map: backTex || frontTex, roughness: 0.72 })
    ]
  );
  baseBody.castShadow = true;

  // Hinged top cover / flap (when closed = 0 rad, covers front with primaryTexture; when open = -2.2 rad, reveals inner)
  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, cardH / 2, 0.03);

  const flapMesh = new THREE.Mesh(
    new THREE.BoxGeometry(cardW, cardH, 0.025),
    [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xf4ede1, roughness: 0.85 })
    ]
  );
  flapMesh.position.set(0, -cardH / 2, 0);
  flapMesh.castShadow = true;
  flapPivot.add(flapMesh);

  // Inner Telugu invitation sheet (slides out slightly when card opens)
  const innerSheet = new THREE.Mesh(
    new THREE.BoxGeometry(cardW * 0.92, cardH * 0.88, 0.015),
    [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      new THREE.MeshStandardMaterial({ map: innerTex || openTex, roughness: 0.78 }),
      edgeMat
    ]
  );
  innerSheet.position.set(0, 0, 0.018);

  const cardAssembly = new THREE.Group();
  cardAssembly.add(baseBody, innerSheet, flapPivot);
  cardAssembly.position.y = -0.1;
  cardAssembly.rotation.x = -0.18;

  group.add(cardAssembly, createPedestal(1.75));

  return {
    group,
    setCardOpenProgress(t) {
      // t in [0, 1]
      flapPivot.rotation.x = -t * 2.15;
      innerSheet.position.y = t * 0.55;
      innerSheet.position.z = 0.018 + t * 0.05;
    }
  };
}

async function buildAarthiPlateModel(artifact, loader, renderer) {
  const group = new THREE.Group();
  const [topTex, bottomTex] = await Promise.all([
    loadTexture(loader, artifact.primaryTexture, renderer),
    loadTexture(loader, artifact.bottomTexture, renderer)
  ]);

  const topImg = topTex?.image;
  const bottomImg = bottomTex?.image;

  // Spun brass plate profile matching the real Kedah Aarthi Tattu side profile
  const R_MAX = 1.54;
  const topProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.95, 0.01),
    new THREE.Vector2(1.14, 0.14),
    new THREE.Vector2(1.42, 0.24),
    new THREE.Vector2(1.52, 0.265),
    new THREE.Vector2(R_MAX, 0.245)
  ];

  const bottomProfile = [
    new THREE.Vector2(0.0, -0.055),
    new THREE.Vector2(0.93, -0.045),
    new THREE.Vector2(1.12, 0.085),
    new THREE.Vector2(1.40, 0.185),
    new THREE.Vector2(R_MAX, 0.245)
  ];

  const applyRimDentsAndPlanarUVs = (geo, uvScale, flipV) => {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);

      // Subtle physical denting/waviness on the outer rim matching real artifact
      let newY = y;
      if (r > 1.15) {
        const angle = Math.atan2(z, x);
        const dent = Math.sin(angle * 5) * 0.02 + Math.cos(angle * 3 + 1.1) * 0.015;
        newY = y + dent * ((r - 1.15) / (R_MAX - 1.15));
        pos.setY(i, newY);
      }

      // Planar radial UV mapping from center so only the brass plate (no background) maps onto the 3D surface
      const u = 0.5 + (x / R_MAX) * uvScale;
      const v = 0.5 + (flipV ? -z : z) / R_MAX * uvScale;
      uv.setXY(i, u, v);
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;
    geo.computeVertexNormals();
  };

  const topGeo = new THREE.LatheGeometry(topProfile, 96);
  applyRimDentsAndPlanarUVs(topGeo, 0.465, true);

  const bottomGeo = new THREE.LatheGeometry(bottomProfile, 96);
  applyRimDentsAndPlanarUVs(bottomGeo, 0.46, false);

  const topMat = new THREE.MeshStandardMaterial({
    map: topTex,
    color: topImg ? 0xffffff : 0xc59a47,
    roughness: 0.42,
    metalness: 0.28,
    side: THREE.DoubleSide
  });

  const bottomMat = new THREE.MeshStandardMaterial({
    map: bottomTex || topTex,
    color: bottomImg ? 0xffffff : 0xb38a3c,
    roughness: 0.46,
    metalness: 0.28,
    side: THREE.DoubleSide
  });

  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;

  const bottomMesh = new THREE.Mesh(bottomGeo, bottomMat);
  bottomMesh.castShadow = true;
  bottomMesh.receiveShadow = true;

  const plateAssembly = new THREE.Group();
  plateAssembly.add(topMesh, bottomMesh);
  plateAssembly.rotation.x = 0.52;
  plateAssembly.position.y = -0.05;

  group.add(plateAssembly, createPedestal(1.65));
  return { group };
}

async function buildMuseumDisplayModel(artifact, loader, renderer) {
  const group = new THREE.Group();
  const [tex, detailTex] = await Promise.all([
    loadTexture(loader, artifact.primaryTexture, renderer),
    artifact.detailTexture ? loadTexture(loader, artifact.detailTexture, renderer) : Promise.resolve(null)
  ]);

  const img = tex?.image;
  const aspect = img && img.height ? img.width / img.height : 0.75;

  const maxH = 2.45;
  const maxW = 2.55;
  let photoH = maxH;
  let photoW = photoH * aspect;
  if (photoW > maxW) {
    photoW = maxW;
    photoH = photoW / aspect;
  }

  // Primary untouched 2D image
  const photoMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(photoW, photoH),
    new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.45,
      metalness: 0.02
    })
  );
  photoMesh.position.z = 0.055;
  photoMesh.castShadow = true;

  // Cream acid-free matboard
  const matW = photoW + 0.28;
  const matH = photoH + 0.28;
  const matMesh = new THREE.Mesh(
    new THREE.BoxGeometry(matW, matH, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xf1e8d8, roughness: 0.85 })
  );
  matMesh.position.z = 0.025;

  // Brass inner trim
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(matW + 0.05, matH + 0.05, 0.06),
    createBrassMaterial(0.3, 0.88)
  );
  trim.position.z = 0.01;

  // Outer teak wood museum frame
  const frameW = matW + 0.22;
  const frameH = matH + 0.22;
  const frameMesh = new THREE.Mesh(
    new THREE.BoxGeometry(frameW, frameH, 0.1),
    createWoodMaterial()
  );
  frameMesh.position.z = -0.02;
  frameMesh.castShadow = true;

  // Protective glass subtle sheen
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(matW, matH),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
      roughness: 0.08,
      metalness: 0.0,
      reflectivity: 0.9
    })
  );
  glass.position.z = 0.068;

  // Rear brass easel stand
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 1.8, 0.06),
    createBrassMaterial(0.4, 0.75)
  );
  stand.position.set(0, -0.35, -0.42);
  stand.rotation.x = 0.38;

  const frameAssembly = new THREE.Group();
  frameAssembly.add(frameMesh, trim, matMesh, photoMesh, glass, stand);
  frameAssembly.position.y = -0.05;
  frameAssembly.rotation.x = -0.06;

  // Optional secondary detail card floating angled beside the main frame (matching draped-textile style)
  if (detailTex) {
    const dImg = detailTex.image;
    const dAspect = dImg && dImg.height ? dImg.width / dImg.height : 0.75;
    const dMax = 0.9;
    let dH = dMax;
    let dW = dH * dAspect;
    if (dW > dMax) {
      dW = dMax;
      dH = dW / dAspect;
    }

    const detailCard = new THREE.Mesh(
      new THREE.BoxGeometry(dW, dH, 0.04),
      [
        createBrassMaterial(),
        createBrassMaterial(),
        createBrassMaterial(),
        createBrassMaterial(),
        new THREE.MeshStandardMaterial({ map: detailTex, roughness: 0.55 }),
        createWoodMaterial()
      ]
    );
    detailCard.position.set(frameW * 0.5 + dW * 0.5 + 0.22, -0.58, 0.24);
    detailCard.rotation.y = -0.35;
    detailCard.castShadow = true;
    group.add(detailCard);
  }

  group.add(frameAssembly, createPedestal(1.55));
  return { group };
}

export async function buildArtifactModel(artifact, renderer) {
  const loader = new THREE.TextureLoader();

  switch (artifact.modelType) {
    case 'framed-photo':
      return buildFramedPhotoModel(artifact, loader, renderer);
    case 'draped-textile':
      return buildDrapedTextileModel(artifact, loader, renderer);
    case 'archival-strip':
      return buildArchivalStripModel(artifact, loader, renderer);
    case 'wedding-card':
      return buildWeddingCardModel(artifact, loader, renderer);
    case 'aarthi-plate':
      return buildAarthiPlateModel(artifact, loader, renderer);
    case 'museum-display':
      return buildMuseumDisplayModel(artifact, loader, renderer);
    default:
      return buildFramedPhotoModel(artifact, loader, renderer);
  }
}
