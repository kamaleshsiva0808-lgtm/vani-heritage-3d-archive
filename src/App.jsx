import React, { useMemo, useState } from 'react';
import { Player } from '@remotion/player';
import { ARTIFACTS } from './data/artifacts';
import ThreeArtifactViewer from './components/ThreeArtifactViewer';
import { ArtifactShowcase, SHOWCASE_DURATION } from './remotion/ArtifactShowcase';

export default function App() {
  const [selectedId, setSelectedId] = useState(ARTIFACTS[0].id);
  const [category, setCategory] = useState('all');
  const [mode, setMode] = useState('3d'); // '3d' | 'remotion'
  const [activeTab, setActiveTab] = useState('all');
  const [inspectMedia, setInspectMedia] = useState(null);

  const filteredArtifacts = useMemo(() => {
    if (category === 'all') return ARTIFACTS;
    return ARTIFACTS.filter((a) => a.category === category);
  }, [category]);

  const categoryCounts = useMemo(() => {
    return ARTIFACTS.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {});
  }, []);

  const activeArtifact = useMemo(() => {
    return ARTIFACTS.find((a) => a.id === selectedId) || ARTIFACTS[0];
  }, [selectedId]);

  const selectCategory = (cat) => {
    setCategory(cat);
    const list = cat === 'all' ? ARTIFACTS : ARTIFACTS.filter((a) => a.category === cat);
    if (list.length > 0 && !list.some((a) => a.id === selectedId)) {
      setSelectedId(list[0].id);
    }
  };

  const dossierSections = [
    { key: 'latarBelakang', title: 'Latar Belakang', icon: '📜', cls: 'type-bg', items: activeArtifact.latarBelakang },
    { key: 'kegunaan', title: 'Kegunaan', icon: '✦', cls: 'type-use', items: activeArtifact.kegunaan },
    { key: 'kerosakan', title: 'Kerosakan', icon: '⚠', cls: 'type-dmg', items: activeArtifact.kerosakan },
    { key: 'konservasi', title: 'Langkah Konservasi', icon: '🛡', cls: 'type-con', items: activeArtifact.konservasi }
  ];

  const visibleSections =
    activeTab === 'all' ? dossierSections : dossierSections.filter((s) => s.key === activeTab);

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-crest">✦</div>
          <div>
            <p className="brand-eyebrow">Muzium Digital Three.js &amp; Remotion</p>
            <h1 className="brand-title">Arkib Warisan Perkahwinan Masyarakat India</h1>
          </div>
        </div>

        <div className="mode-switch" role="group" aria-label="Mod paparan">
          <button
            type="button"
            className={`mode-btn ${mode === '3d' ? 'active' : ''}`}
            onClick={() => setMode('3d')}
          >
            ❖ Model 3D Interaktif
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'remotion' ? 'active' : ''}`}
            onClick={() => setMode('remotion')}
          >
            ▶ Video Dokumentari (Remotion)
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-pills">
          <button
            type="button"
            className={`pill ${category === 'all' ? 'active' : ''}`}
            onClick={() => selectCategory('all')}
          >
            Semua Artifak ({ARTIFACTS.length})
          </button>
          <button
            type="button"
            className={`pill ${category === 'fotografi' ? 'active' : ''}`}
            onClick={() => selectCategory('fotografi')}
          >
            Fotografi ({categoryCounts.fotografi || 0})
          </button>
          <button
            type="button"
            className={`pill ${category === 'tekstil' ? 'active' : ''}`}
            onClick={() => selectCategory('tekstil')}
          >
            Tekstil &amp; Busana ({categoryCounts.tekstil || 0})
          </button>
          <button
            type="button"
            className={`pill ${category === 'dokumen' ? 'active' : ''}`}
            onClick={() => selectCategory('dokumen')}
          >
            Dokumen &amp; Kad ({categoryCounts.dokumen || 0})
          </button>
          <button
            type="button"
            className={`pill ${category === 'logam' ? 'active' : ''}`}
            onClick={() => selectCategory('logam')}
          >
            Logam &amp; Upacara ({categoryCounts.logam || 0})
          </button>
          <button
            type="button"
            className={`pill ${category === 'batu' ? 'active' : ''}`}
            onClick={() => selectCategory('batu')}
          >
            Batu &amp; Ritual ({categoryCounts.batu || 0})
          </button>
        </div>
      </div>

      {mode === '3d' ? (
        <main className="workspace-grid">
          {/* Left Column: Interactive Three.js 3D Model + Artifact Selector Rail */}
          <section className="stage-column">
            <ThreeArtifactViewer artifact={activeArtifact} />

            {/* 7-Artifact Selector Rail */}
            <div className="artifact-rail-wrap">
              <div className="rail-header">
                <span>Pilih Artifak ({filteredArtifacts.length})</span>
                <span className="rail-hint">Klik untuk muat model 3D khusus</span>
              </div>
              <div className="artifact-rail">
                {filteredArtifacts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`rail-card ${item.id === activeArtifact.id ? 'active' : ''}`}
                    onClick={() => setSelectedId(item.id)}
                  >
                    <div className="rail-thumb">
                      <img src={encodeURI(item.primaryTexture)} alt={item.shortName} />
                    </div>
                    <div className="rail-meta">
                      <span className="rail-id">{item.id}</span>
                      <span className="rail-code">{item.code}</span>
                      <span className="rail-name">{item.shortName}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Right Column: Artifact Dossier + Original 2D Media Gallery */}
          <aside className="dossier-column">
            <div className="dossier-header">
              <div className="dossier-badges">
                <span className="badge-cat">{activeArtifact.categoryLabel}</span>
                <span className="badge-id">{activeArtifact.id}</span>
                <span className="badge-code">{activeArtifact.code}</span>
              </div>
              <h2 className="dossier-title">{activeArtifact.name}</h2>
              <p className="dossier-subtitle">{activeArtifact.subtitle}</p>
            </div>

            <div className="dossier-tabs">
              <button
                type="button"
                className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                Semua
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'latarBelakang' ? 'active' : ''}`}
                onClick={() => setActiveTab('latarBelakang')}
              >
                Latar Belakang
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'kegunaan' ? 'active' : ''}`}
                onClick={() => setActiveTab('kegunaan')}
              >
                Kegunaan
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'kerosakan' ? 'active' : ''}`}
                onClick={() => setActiveTab('kerosakan')}
              >
                Kerosakan
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'konservasi' ? 'active' : ''}`}
                onClick={() => setActiveTab('konservasi')}
              >
                Konservasi
              </button>
            </div>

            <div className="dossier-scroll">
              {visibleSections.map((sec) => (
                <div key={sec.key} className={`info-box ${sec.cls}`}>
                  <h3>
                    <span>{sec.icon}</span> {sec.title}
                  </h3>
                  <ul>
                    {sec.items.map((text, i) => (
                      <li key={i}>{text}</li>
                    ))}
                  </ul>
                </div>
              ))}

              {/* Original 2D Media Switcher */}
              <div className="media-gallery-box">
                <div className="media-gallery-head">
                  <h4>Media 2D Asli Terisih ({activeArtifact.media.length})</h4>
                  <span>Klik untuk periksa resolusi penuh</span>
                </div>
                <div className="media-grid">
                  {activeArtifact.media.map((m, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="media-tile"
                      onClick={() => setInspectMedia(m)}
                    >
                      {m.type === 'video' ? (
                        <div className="video-tile-icon">▶ Video</div>
                      ) : (
                        <img src={encodeURI(m.src)} alt={m.label} />
                      )}
                      <span className="media-tile-label">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </main>
      ) : (
        <main className="remotion-stage">
          <div className="remotion-card">
            <div className="remotion-head">
              <div>
                <h2>Tayangan Dokumentari Artifak (Remotion Player)</h2>
                <p>
                  Komposisi video interaktif merangkumi kesemua {ARTIFACTS.length} artifak, nama rasmi, kerosakan,
                  dan langkah konservasi.
                </p>
              </div>
            </div>
            <div className="remotion-player-wrap">
              <Player
                component={ArtifactShowcase}
                durationInFrames={SHOWCASE_DURATION}
                compositionWidth={1280}
                compositionHeight={720}
                fps={30}
                controls
                loop
                style={{ width: '100%', borderRadius: 14, overflow: 'hidden' }}
              />
            </div>
          </div>
        </main>
      )}

      {/* Lightbox for untouched 2D photo/video inspection */}
      {inspectMedia && (
        <div className="lightbox" onClick={() => setInspectMedia(null)}>
          <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setInspectMedia(null)}
              aria-label="Tutup"
            >
              ✕
            </button>
            <div className="lightbox-caption">
              <strong>{activeArtifact.name}</strong> ({activeArtifact.code}) — {inspectMedia.label}
            </div>
            {inspectMedia.type === 'video' ? (
              <video src={encodeURI(inspectMedia.src)} controls autoPlay playsInline />
            ) : (
              <img src={encodeURI(inspectMedia.src)} alt={inspectMedia.label} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
