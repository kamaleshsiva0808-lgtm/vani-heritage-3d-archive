import React from 'react';
import { AbsoluteFill, Img, interpolate, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { ARTIFACTS } from '../data/artifacts';

const SLIDE_FRAMES = 120; // 4 seconds per artifact at 30fps

function ArtifactSlide({ artifact, index }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, 15, SLIDE_FRAMES - 15, SLIDE_FRAMES], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const scale = interpolate(frame, [0, SLIDE_FRAMES], [0.96, 1.03], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  const textY = interpolate(frame, [0, 20], [24, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp'
  });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 20% 20%, #241911 0%, #100c09 65%, #080604 100%)',
        color: '#f7f0e4',
        fontFamily: 'Plus Jakarta Sans, sans-serif',
        opacity,
        padding: 56,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 48
      }}
    >
      <div
        style={{
          flex: '0 0 46%',
          height: '82%',
          background: '#0a0806',
          borderRadius: 20,
          border: '1px solid rgba(212, 168, 83, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
          overflow: 'hidden'
        }}
      >
        <Img
          src={artifact.primaryTexture}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
            transform: `scale(${scale})`,
            borderRadius: 8
          }}
        />
      </div>

      <div
        style={{
          flex: 1,
          transform: `translateY(${textY}px)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}
      >
        <div
          style={{
            fontSize: 16,
            letterSpacing: 3,
            textTransform: 'uppercase',
            color: '#d4a853',
            fontWeight: 700
          }}
        >
          {artifact.id} • {artifact.code} • {artifact.categoryLabel} ({index + 1}/{ARTIFACTS.length})
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 38,
            lineHeight: 1.15,
            fontFamily: 'Cormorant Garamond, Georgia, serif',
            color: '#f7f0e4'
          }}
        >
          {artifact.name}
        </h1>

        <div
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: 'rgba(255,255,255,0.03)',
            borderLeft: '4px solid #487eb0'
          }}
        >
          <div style={{ fontSize: 13, color: '#9bbce0', fontWeight: 700, marginBottom: 4 }}>
            LATAR BELAKANG
          </div>
          <div style={{ fontSize: 18, color: '#dfd3c0' }}>{artifact.latarBelakang[0]}</div>
        </div>

        <div
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: 'rgba(255,255,255,0.03)',
            borderLeft: '4px solid #b84a39'
          }}
        >
          <div style={{ fontSize: 13, color: '#e59a8d', fontWeight: 700, marginBottom: 4 }}>
            KEROSAKAN
          </div>
          <div style={{ fontSize: 18, color: '#dfd3c0' }}>{artifact.kerosakan[0]}</div>
        </div>

        <div
          style={{
            padding: '14px 18px',
            borderRadius: 12,
            background: 'rgba(255,255,255,0.03)',
            borderLeft: '4px solid #3a8b6c'
          }}
        >
          <div style={{ fontSize: 13, color: '#8ee0b7', fontWeight: 700, marginBottom: 4 }}>
            LANGKAH KONSERVASI
          </div>
          <div style={{ fontSize: 18, color: '#dfd3c0' }}>{artifact.konservasi[0]}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const ArtifactShowcase = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#090705' }}>
      {ARTIFACTS.map((artifact, idx) => (
        <Sequence key={artifact.id} from={idx * SLIDE_FRAMES} durationInFrames={SLIDE_FRAMES}>
          <ArtifactSlide artifact={artifact} index={idx} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const SHOWCASE_DURATION = ARTIFACTS.length * SLIDE_FRAMES;
