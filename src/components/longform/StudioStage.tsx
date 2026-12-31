import React from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { CaptionWord } from '../../types';

export const LF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif';
export const LF_MONO =
  'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, monospace';

export interface ChapterMeta {
  id: string;
  label: string;
  shortLabel: string;
  startSec: number;
  endSec: number;
  accent: string;
  accent2: string;
  orb1: string;
  orb2: string;
}

export const DEFAULT_CHAPTER_PALETTES = [
  { accent: '#38BDF8', accent2: '#FACC15', orb1: 'rgba(56,189,248,0.22)', orb2: 'rgba(99,102,241,0.18)' },
  { accent: '#34D399', accent2: '#FACC15', orb1: 'rgba(16,185,129,0.20)', orb2: 'rgba(250,204,21,0.13)' },
  { accent: '#22D3EE', accent2: '#818CF8', orb1: 'rgba(34,211,238,0.22)', orb2: 'rgba(129,140,248,0.18)' },
  { accent: '#A78BFA', accent2: '#38BDF8', orb1: 'rgba(167,139,250,0.22)', orb2: 'rgba(56,189,248,0.15)' },
  { accent: '#FB7185', accent2: '#FBBF24', orb1: 'rgba(251,113,133,0.19)', orb2: 'rgba(251,191,36,0.15)' },
  { accent: '#60A5FA', accent2: '#34D399', orb1: 'rgba(96,165,250,0.22)', orb2: 'rgba(52,211,153,0.16)' },
  { accent: '#FBBF24', accent2: '#34D399', orb1: 'rgba(251,191,36,0.19)', orb2: 'rgba(52,211,153,0.16)' },
  { accent: '#34D399', accent2: '#38BDF8', orb1: 'rgba(52,211,153,0.24)', orb2: 'rgba(56,189,248,0.18)' },
];

export const formatTimecode = (sec: number): string => {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
};

export const GlassCard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  glowColor?: string;
  padding?: string | number;
}> = ({ children, style, glowColor, padding = 28 }) => (
  <div
    style={{
      background: 'linear-gradient(180deg, rgba(20, 27, 42, 0.90) 0%, rgba(12, 17, 29, 0.94) 100%)',
      border: glowColor ? `1.5px solid ${glowColor}` : '1.5px solid rgba(148, 163, 184, 0.22)',
      borderRadius: 24,
      padding,
      boxShadow: glowColor
        ? `0 24px 60px -12px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 0 42px -10px ${glowColor}55`
        : '0 22px 54px -12px rgba(0,0,0,0.62), 0 1px 0 rgba(255,255,255,0.06) inset',
      backdropFilter: 'blur(16px)',
      ...style,
    }}
  >
    {children}
  </div>
);

export const PillBadge: React.FC<{
  label: string;
  color: string;
  bg?: string;
  icon?: string;
  mono?: boolean;
  style?: React.CSSProperties;
}> = ({ label, color, bg, icon, mono = false, style }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 9,
      padding: '8px 18px',
      borderRadius: 999,
      border: `1.5px solid ${color}88`,
      backgroundColor: bg || `${color}1C`,
      color,
      fontSize: 16,
      fontWeight: 800,
      letterSpacing: mono ? '0.02em' : '0.07em',
      textTransform: mono ? 'none' : 'uppercase',
      fontFamily: mono ? LF_MONO : LF_FONT,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {icon && <span style={{ fontSize: 17 }}>{icon}</span>}
    <span>{label}</span>
  </div>
);

export const ChapterHeader: React.FC<{
  index: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  accent: string;
  subtitle?: string;
}> = ({ index, eyebrow, title, highlight, accent, subtitle }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span
        style={{
          fontFamily: LF_MONO,
          fontSize: 15,
          fontWeight: 800,
          color: '#071018',
          backgroundColor: accent,
          padding: '4px 12px',
          borderRadius: 8,
          letterSpacing: '0.04em',
        }}
      >
        {index}
      </span>
      <span
        style={{
          fontSize: 16,
          fontWeight: 800,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: accent,
        }}
      >
        {eyebrow}
      </span>
    </div>
    <div
      style={{
        fontSize: 52,
        fontWeight: 900,
        color: '#F8FAFC',
        letterSpacing: '-0.032em',
        lineHeight: 1.06,
      }}
    >
      {title}{' '}
      {highlight && <span style={{ color: accent }}>{highlight}</span>}
    </div>
    {subtitle && (
      <div style={{ fontSize: 22, color: '#94A3B8', fontWeight: 500, lineHeight: 1.35 }}>
        {subtitle}
      </div>
    )}
  </div>
);

export const StudioBackground: React.FC<{
  orb1: string;
  orb2: string;
  accent: string;
  children: React.ReactNode;
}> = ({ orb1, orb2, accent, children }) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.011) * 55;
  const driftY = Math.cos(frame * 0.009) * 38;
  const gridShift = (frame * 0.35) % 64;

  // Deterministic subtle ambient particles
  const particles = [
    { x: 110, y: 180, s: 3, sp: 0.018 },
    { x: 380, y: 820, s: 2.5, sp: 0.023 },
    { x: 740, y: 260, s: 3, sp: 0.015 },
    { x: 1120, y: 140, s: 2.5, sp: 0.021 },
    { x: 1480, y: 780, s: 3.5, sp: 0.014 },
    { x: 1760, y: 240, s: 2.5, sp: 0.02 },
    { x: 260, y: 520, s: 2, sp: 0.026 },
    { x: 1640, y: 540, s: 2.5, sp: 0.019 },
    { x: 960, y: 880, s: 2, sp: 0.017 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070B12',
        fontFamily: LF_FONT,
        overflow: 'hidden',
        color: '#F8FAFC',
      }}
    >
      {/* Animated Radial Aurora Orbs */}
      <div
        style={{
          position: 'absolute',
          width: 980,
          height: 980,
          borderRadius: '50%',
          top: -260 + driftY,
          left: -140 + driftX,
          background: `radial-gradient(circle, ${orb1} 0%, transparent 66%)`,
          filter: 'blur(24px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 920,
          height: 920,
          borderRadius: '50%',
          bottom: -300 - driftY,
          right: -120 - driftX,
          background: `radial-gradient(circle, ${orb2} 0%, transparent 68%)`,
          filter: 'blur(28px)',
          pointerEvents: 'none',
        }}
      />

      {/* Precision Engineering Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -64,
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.055) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          transform: `translate(${gridShift * 0.5}px, ${gridShift * 0.5}px)`,
          pointerEvents: 'none',
        }}
      />

      {/* Subtle Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, transparent 48%, rgba(3, 6, 12, 0.72) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Ambient Floating Particles */}
      {particles.map((p, idx) => {
        const py = p.y + Math.sin(frame * p.sp + idx * 1.7) * 26;
        const px = p.x + Math.cos(frame * p.sp * 0.7 + idx) * 18;
        const op = 0.16 + 0.18 * (0.5 + 0.5 * Math.sin(frame * 0.04 + idx * 2.1));
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: px,
              top: py,
              width: p.s * 2,
              height: p.s * 2,
              borderRadius: '50%',
              backgroundColor: idx % 2 === 0 ? accent : '#FFFFFF',
              opacity: op,
              pointerEvents: 'none',
            }}
          />
        );
      })}

      {/* Main Content */}
      {children}

      {/* Ultra-Subtle Top Edge Accent Line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
          opacity: 0.75,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

export const StudioTopBar: React.FC<{
  brandHandle: string;
  chapters: ChapterMeta[];
  activeChapterIdx: number;
}> = ({ brandHandle, chapters, activeChapterIdx }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;
  const totalSec = durationInFrames / fps;
  const active = chapters[activeChapterIdx] || chapters[0];

  return (
    <div
      style={{
        position: 'absolute',
        top: 22,
        left: 52,
        right: 52,
        height: 54,
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
      }}
    >
      {/* Brand Badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '6px 18px 6px 6px',
          borderRadius: 999,
          backgroundColor: 'rgba(13, 19, 31, 0.85)',
          border: '1.5px solid rgba(148, 163, 184, 0.25)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            overflow: 'hidden',
            border: '1.5px solid rgba(255,255,255,0.2)',
            backgroundColor: '#0A1628',
          }}
        >
          <Img
            src={staticFile('logo.png')}
            style={{ width: '112%', height: '112%', objectFit: 'cover' }}
          />
        </div>
        <span style={{ fontSize: 18, fontWeight: 800, color: '#F8FAFC', letterSpacing: '-0.01em' }}>
          {brandHandle}
        </span>
      </div>

      {/* Chapter Progress Stepper */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          maxWidth: 1120,
        }}
      >
        {chapters.map((ch, idx) => {
          const fill =
            idx < activeChapterIdx
              ? 1
              : idx > activeChapterIdx
                ? 0
                : interpolate(currentSec, [ch.startSec, ch.endSec], [0, 1], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  });
          const isCurrent = idx === activeChapterIdx;
          return (
            <div
              key={ch.id}
              style={{
                flex: isCurrent ? 1.7 : 1,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: isCurrent ? 800 : 600,
                  color: isCurrent ? ch.accent : idx < activeChapterIdx ? '#CBD5E1' : '#64748B',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {ch.shortLabel}
              </div>
              <div
                style={{
                  width: '100%',
                  height: 5,
                  borderRadius: 999,
                  backgroundColor: 'rgba(148, 163, 184, 0.22)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.round(fill * 100)}%`,
                    height: '100%',
                    borderRadius: 999,
                    backgroundColor: isCurrent ? ch.accent : '#94A3B8',
                    boxShadow: isCurrent ? `0 0 10px ${ch.accent}` : 'none',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Timecode */}
      <div
        style={{
          fontFamily: LF_MONO,
          fontSize: 15,
          fontWeight: 700,
          color: '#CBD5E1',
          padding: '8px 16px',
          borderRadius: 999,
          backgroundColor: 'rgba(13, 19, 31, 0.85)',
          border: `1.5px solid ${active.accent}44`,
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        <span style={{ color: active.accent }}>{formatTimecode(currentSec)}</span>
        <span style={{ color: '#475569' }}> / </span>
        <span>{formatTimecode(totalSec)}</span>
      </div>
    </div>
  );
};

export const LandscapeCaptions: React.FC<{
  captions: CaptionWord[];
  accent?: string;
}> = ({ captions, accent = '#FACC15' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  if (!captions || captions.length === 0) return null;

  const WORDS_PER_LINE = 6;
  const pages: CaptionWord[][] = [];
  for (let i = 0; i < captions.length; i += WORDS_PER_LINE) {
    pages.push(captions.slice(i, i + WORDS_PER_LINE));
  }

  const activePage = pages.find((page, idx) => {
    const start = page[0].startMs;
    const nextStart = pages[idx + 1]?.[0]?.startMs ?? page[page.length - 1].endMs + 500;
    return currentMs >= start - 60 && currentMs < nextStart - 40;
  });

  if (!activePage) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 28,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 70,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 24px',
          borderRadius: 18,
          backgroundColor: 'rgba(7, 11, 18, 0.86)',
          border: '1.5px solid rgba(148, 163, 184, 0.25)',
          boxShadow: '0 14px 36px rgba(0, 0, 0, 0.65)',
          backdropFilter: 'blur(14px)',
          maxWidth: 1620,
        }}
      >
        {activePage.map((word, idx) => {
          const nextStart = activePage[idx + 1]?.startMs;
          const endBoundary = nextStart !== undefined ? nextStart : word.endMs + 220;
          const isCurrent = currentMs >= word.startMs && currentMs < endBoundary;
          const isPast = currentMs >= endBoundary;
          return (
            <span
              key={`${word.startMs}-${idx}`}
              style={{
                fontFamily: LF_FONT,
                fontSize: 30,
                fontWeight: isCurrent ? 900 : 700,
                letterSpacing: '-0.015em',
                color: isCurrent ? '#070B12' : isPast ? '#E2E8F0' : '#94A3B8',
                backgroundColor: isCurrent ? accent : 'transparent',
                padding: isCurrent ? '3px 12px' : '3px 4px',
                borderRadius: 10,
                transform: isCurrent ? 'scale(1.05)' : 'scale(1)',
                boxShadow: isCurrent ? `0 0 18px ${accent}66` : 'none',
                lineHeight: 1.15,
              }}
            >
              {word.text.trim()}
            </span>
          );
        })}
      </div>
    </div>
  );
};
