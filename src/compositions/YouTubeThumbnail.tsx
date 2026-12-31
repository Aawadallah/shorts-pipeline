import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { z } from 'zod';

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace';

export const ThumbnailPropsSchema = z.object({
  brandHandle: z.string().default('@Aawadallah'),
  thumbnail: z
    .object({
      eyebrow: z.string().default('100% LOCAL · NO GPU BILL'),
      line1: z.string().default('$0 / MO'),
      line2: z.string().default('AI YOUTUBE'),
      line3: z.string().default('PIPELINE'),
      badge: z.string().default('FULL CODE'),
      accent: z.string().default('#34D399'),
      accent2: z.string().default('#FACC15'),
      cardTitle: z.string().default('6-STAGE ENGINE'),
      steps: z
        .array(
          z.object({
            icon: z.string(),
            label: z.string(),
            sub: z.string(),
            color: z.string(),
          })
        )
        .optional(),
    })
    .optional(),
});

export type ThumbnailProps = z.infer<typeof ThumbnailPropsSchema>;

const DEFAULT_STEPS = [
  { icon: '🔎', label: 'Research', sub: 'Search · GitHub', color: '#38BDF8' },
  { icon: '🧠', label: 'Gemma 4', sub: 'Storyboard JSON', color: '#A78BFA' },
  { icon: '🎙️', label: 'Kokoro-82M', sub: 'Local CPU Voice', color: '#FB7185' },
  { icon: '⏱️', label: 'Whisper.cpp', sub: 'Word Captions', color: '#FBBF24' },
  { icon: '🎬', label: 'Remotion', sub: 'React → 1080p', color: '#34D399' },
  { icon: '🚀', label: 'YouTube API', sub: 'Private Draft', color: '#60A5FA' },
];

export const YouTubeThumbnail: React.FC<ThumbnailProps> = ({
  brandHandle = '@Aawadallah',
  thumbnail,
}) => {
  const eyebrow = thumbnail?.eyebrow || '100% LOCAL · NO GPU BILL';
  const line1 = thumbnail?.line1 || '$0 / MO';
  const line2 = thumbnail?.line2 || 'AI YOUTUBE';
  const line3 = thumbnail?.line3 || 'PIPELINE';
  const badge = thumbnail?.badge || 'FULL CODE';
  const accent = thumbnail?.accent || '#34D399';
  const accent2 = thumbnail?.accent2 || '#FACC15';
  const cardTitle = thumbnail?.cardTitle || '6-STAGE ENGINE';
  const steps = thumbnail?.steps && thumbnail.steps.length > 0 ? thumbnail.steps : DEFAULT_STEPS;

  return (
    <AbsoluteFill
      style={{
        width: 1280,
        height: 720,
        backgroundColor: '#060A12',
        fontFamily: FONT,
        color: '#F8FAFC',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Dramatic High-Contrast Studio Glows */}
      <div
        style={{
          position: 'absolute',
          width: 780,
          height: 780,
          borderRadius: '50%',
          top: -220,
          left: -160,
          background: `radial-gradient(circle, ${accent}42 0%, transparent 64%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 740,
          height: 740,
          borderRadius: '50%',
          bottom: -240,
          right: -120,
          background: 'radial-gradient(circle, rgba(56,189,248,0.36) 0%, transparent 66%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 500,
          height: 500,
          borderRadius: '50%',
          top: 120,
          right: 120,
          background: `radial-gradient(circle, ${accent2}24 0%, transparent 68%)`,
        }}
      />

      {/* Crisp Subtle Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.08) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Outer High-Contrast Border Frame */}
      <div
        style={{
          position: 'absolute',
          inset: 14,
          borderRadius: 24,
          border: '2px solid rgba(148,163,184,0.22)',
          pointerEvents: 'none',
        }}
      />

      {/* Main Split Layout */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          width: '100%',
          height: '100%',
          padding: '44px 52px',
          display: 'grid',
          gridTemplateColumns: '1.16fr 0.94fr',
          gap: 34,
          alignItems: 'center',
        }}
      >
        {/* LEFT: Monumental High-CTR Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Eyebrow Pill */}
          <div
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              alignItems: 'center',
              gap: 10,
              padding: '10px 20px',
              borderRadius: 999,
              backgroundColor: 'rgba(250, 204, 21, 0.16)',
              border: `2px solid ${accent2}`,
              color: accent2,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              boxShadow: `0 0 28px ${accent2}33`,
            }}
          >
            <span>⚡</span>
            <span>{eyebrow}</span>
          </div>

          {/* 3-Line Massive Headline */}
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 0.96, letterSpacing: '-0.045em' }}>
            <div
              style={{
                fontSize: 126,
                fontWeight: 950,
                background: `linear-gradient(90deg, ${accent} 0%, ${accent2} 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: `drop-shadow(0 8px 26px ${accent}44)`,
              }}
            >
              {line1}
            </div>
            <div
              style={{
                fontSize: 94,
                fontWeight: 950,
                color: '#FFFFFF',
                textShadow: '0 8px 28px rgba(0,0,0,0.8)',
                marginTop: 6,
              }}
            >
              {line2}
            </div>
            <div
              style={{
                fontSize: 94,
                fontWeight: 950,
                color: '#38BDF8',
                textShadow: '0 8px 28px rgba(56,189,248,0.4)',
                marginTop: 2,
              }}
            >
              {line3}
            </div>
          </div>

          {/* Bottom Brand + Payoff Pill */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 14 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '8px 20px 8px 8px',
                borderRadius: 999,
                backgroundColor: 'rgba(13, 19, 32, 0.92)',
                border: '2px solid rgba(148,163,184,0.35)',
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  backgroundColor: '#0A1628',
                  border: '2px solid rgba(255,255,255,0.25)',
                }}
              >
                <Img
                  src={staticFile('logo.png')}
                  style={{ width: '112%', height: '112%', objectFit: 'cover' }}
                />
              </div>
              <span style={{ fontSize: 22, fontWeight: 900, color: '#F8FAFC' }}>
                {brandHandle}
              </span>
            </div>

            <div
              style={{
                padding: '12px 24px',
                borderRadius: 14,
                backgroundColor: accent,
                color: '#060A12',
                fontSize: 22,
                fontWeight: 950,
                letterSpacing: '0.04em',
                boxShadow: `0 10px 30px ${accent}55`,
              }}
            >
              {badge} →
            </div>
          </div>
        </div>

        {/* RIGHT: Bold Tilted Pipeline Visual Card */}
        <div
          style={{
            transform: 'rotate(-1.8deg)',
            background: 'linear-gradient(180deg, rgba(18, 26, 44, 0.96) 0%, rgba(10, 15, 27, 0.98) 100%)',
            border: '2.5px solid rgba(56, 189, 248, 0.65)',
            borderRadius: 28,
            padding: '24px 26px',
            boxShadow: '0 30px 70px rgba(0,0,0,0.75), 0 0 50px rgba(56,189,248,0.22)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {/* Card Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#FB7185' }} />
              <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#FBBF24' }} />
              <span style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: '#34D399' }} />
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 16,
                  fontWeight: 900,
                  color: '#7DD3FC',
                  marginLeft: 8,
                  letterSpacing: '0.06em',
                }}
              >
                {cardTitle}
              </span>
            </div>
            <span
              style={{
                fontFamily: MONO,
                fontSize: 14,
                fontWeight: 900,
                color: '#060A12',
                backgroundColor: '#34D399',
                padding: '4px 12px',
                borderRadius: 8,
              }}
            >
              APPLE SILICON
            </span>
          </div>

          {/* 2x3 High-Contrast Stage Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {steps.slice(0, 6).map((s, idx) => (
              <div
                key={s.label}
                style={{
                  padding: '14px 14px',
                  borderRadius: 16,
                  backgroundColor: 'rgba(6, 10, 18, 0.85)',
                  border: `2px solid ${s.color}88`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 13,
                    backgroundColor: `${s.color}24`,
                    border: `2px solid ${s.color}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    flexShrink: 0,
                  }}
                >
                  {s.icon}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: MONO, fontSize: 12, fontWeight: 900, color: s.color }}>
                    STAGE {idx}
                  </div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.1 }}>
                    {s.label}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#94A3B8', marginTop: 2 }}>
                    {s.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 16px',
              borderRadius: 14,
              backgroundColor: 'rgba(52, 211, 153, 0.14)',
              border: '1.5px solid rgba(52, 211, 153, 0.5)',
              fontFamily: MONO,
              fontSize: 16,
              fontWeight: 900,
            }}
          >
            <span style={{ color: '#6EE7B7' }}>✓ SHORTS + 1080P HD</span>
            <span style={{ color: '#FACC15' }}>GITHUB OPEN SOURCE</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
