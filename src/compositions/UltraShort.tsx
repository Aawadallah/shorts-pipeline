import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { CaptionWordSchema } from '../types';

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, monospace';

export const UltraShortSceneTimingSchema = z.object({
  id: z.string(),
  startSec: z.number(),
  endSec: z.number(),
});

export const UltraShortPropsSchema = z.object({
  slug: z.string(),
  composition: z.string().optional(),
  variant: z.enum(['vs-models', 'memory-fix', 'hostile-auditor', 'privacy-toggles']),
  lang: z.enum(['en', 'ar']).default('en'),
  style: z.enum(['dark', 'neobrutalist']).default('dark'),
  showCaptions: z.boolean().default(true),
  brandHandle: z.string().default('@Aawadallah'),
  brandBadge: z.string().default('A'),
  audioFile: z.string().optional(),
  bgmFile: z.string().optional(),
  durationInSeconds: z.number().default(38),
  captions: z.array(CaptionWordSchema).default([]),
  scenes: z.array(UltraShortSceneTimingSchema).optional(),
  voiceoverScript: z.string(),
  youtube: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
    playlistKey: z.string().optional(),
    pinnedQuestion: z.string().optional(),
    pinnedComment: z.string().optional(),
  }),
});

export type UltraShortProps = z.infer<typeof UltraShortPropsSchema>;

/* -------------------------------------------------------------------------- */
/* SHARED PREMIUM CHROME                                                      */
/* -------------------------------------------------------------------------- */
const UltraCanvas: React.FC<{
  orb1: string;
  orb2: string;
  accent: string;
  brandHandle: string;
  children: React.ReactNode;
}> = ({ orb1, orb2, accent, brandHandle, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: 'clamp',
  });
  const driftX = Math.sin(frame * 0.03) * 45;
  const driftY = Math.cos(frame * 0.024) * 40;
  const gridShift = (frame * 0.65) % 52;

  const particles = [
    { x: 140, y: 310, s: 4, sp: 0.045 },
    { x: 920, y: 420, s: 3.5, sp: 0.038 },
    { x: 240, y: 1220, s: 4.5, sp: 0.032 },
    { x: 860, y: 1380, s: 3.5, sp: 0.041 },
    { x: 520, y: 240, s: 3, sp: 0.05 },
    { x: 760, y: 760, s: 3, sp: 0.035 },
    { x: 120, y: 880, s: 3.5, sp: 0.043 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#060A12',
        fontFamily: FONT,
        color: '#F8FAFC',
        overflow: 'hidden',
      }}
    >
      {/* Dynamic Aurora Orbs */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          top: -220 + driftY,
          left: -180 + driftX,
          background: `radial-gradient(circle, ${orb1} 0%, transparent 65%)`,
          filter: 'blur(26px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 860,
          height: 860,
          borderRadius: '50%',
          bottom: -180 - driftY,
          right: -180 - driftX,
          background: `radial-gradient(circle, ${orb2} 0%, transparent 66%)`,
          filter: 'blur(30px)',
          pointerEvents: 'none',
        }}
      />

      {/* Moving Precision Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -52,
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.065) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          transform: `translateY(${gridShift}px)`,
          pointerEvents: 'none',
        }}
      />

      {/* Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 42%, rgba(2,5,10,0.78) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Ambient Particles */}
      {particles.map((p, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: p.x + Math.cos(frame * p.sp + idx) * 20,
            top: p.y + Math.sin(frame * p.sp * 1.1 + idx * 1.6) * 28,
            width: p.s * 2,
            height: p.s * 2,
            borderRadius: '50%',
            backgroundColor: idx % 2 === 0 ? accent : '#FFFFFF',
            opacity: 0.22 + 0.22 * (0.5 + 0.5 * Math.sin(frame * 0.08 + idx)),
            boxShadow: `0 0 12px ${accent}`,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Top Safe Header + Brand Pill + Laser Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 72,
          left: 52,
          right: 52,
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '7px 22px 7px 8px',
              borderRadius: 999,
              backgroundColor: 'rgba(13,19,32,0.88)',
              border: '2px solid rgba(148,163,184,0.28)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.5)',
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(255,255,255,0.22)',
                backgroundColor: '#0A1628',
              }}
            >
              <Img
                src={staticFile('logo.png')}
                style={{ width: '112%', height: '112%', objectFit: 'cover' }}
              />
            </div>
            <span style={{ fontSize: 25, fontWeight: 900, color: '#F8FAFC', letterSpacing: '-0.02em' }}>
              {brandHandle}
            </span>
          </div>

          <div
            style={{
              fontFamily: MONO,
              fontSize: 19,
              fontWeight: 900,
              color: accent,
              padding: '9px 18px',
              borderRadius: 999,
              backgroundColor: `${accent}1F`,
              border: `2px solid ${accent}88`,
              letterSpacing: '0.06em',
            }}
          >
            AI TIPS · 2027
          </div>
        </div>

        {/* Neon Progress Bar */}
        <div
          style={{
            width: '100%',
            height: 8,
            borderRadius: 999,
            backgroundColor: 'rgba(148,163,184,0.2)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${accent}, #FACC15)`,
              boxShadow: `0 0 18px ${accent}`,
            }}
          />
        </div>
      </div>

      {/* Main Content */}
      {children}

      {/* Top accent laser hairline */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: `linear-gradient(90deg, transparent, ${accent}, #FACC15, transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};

const SceneWrap: React.FC<{
  durationInFrames: number;
  isFirst: boolean;
  isLast: boolean;
  children: React.ReactNode;
}> = ({ durationInFrames, isFirst, isLast, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeOut = isLast
    ? 1
    : interpolate(frame, [Math.max(1, durationInFrames - 8), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const push = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.028], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
        transform: `scale(${push})`,
        paddingTop: 210,
        paddingBottom: 490,
        paddingLeft: 56,
        paddingRight: 56,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const NeonCard: React.FC<{
  color: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  padding?: string | number;
}> = ({ color, children, style, padding = 34 }) => (
  <div
    style={{
      width: '100%',
      background: 'linear-gradient(180deg, rgba(18, 25, 42, 0.94) 0%, rgba(9, 14, 24, 0.96) 100%)',
      border: `2.5px solid ${color}99`,
      borderRadius: 34,
      padding,
      boxShadow: `0 28px 70px rgba(0,0,0,0.72), 0 0 48px -10px ${color}55, 0 1px 0 rgba(255,255,255,0.08) inset`,
      ...style,
    }}
  >
    {children}
  </div>
);

const BadgePill: React.FC<{ label: string; color: string; solid?: boolean }> = ({
  label,
  color,
  solid = false,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      alignSelf: 'center',
      padding: '12px 28px',
      borderRadius: 999,
      backgroundColor: solid ? color : `${color}22`,
      border: `2.5px solid ${color}`,
      color: solid ? '#060A12' : color,
      fontSize: 24,
      fontWeight: 900,
      letterSpacing: '0.07em',
      textTransform: 'uppercase',
      boxShadow: `0 0 32px ${color}44`,
    }}
  >
    {label}
  </div>
);

const ShortCaptions: React.FC<{ captions: z.infer<typeof CaptionWordSchema>[] }> = ({
  captions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;
  if (!captions || captions.length === 0) return null;

  const WORDS_PER_PAGE = 3;
  const pages: z.infer<typeof CaptionWordSchema>[][] = [];
  for (let i = 0; i < captions.length; i += WORDS_PER_PAGE) {
    pages.push(captions.slice(i, i + WORDS_PER_PAGE));
  }
  const activePage = pages.find((page, idx) => {
    const start = page[0].startMs;
    const nextStart = pages[idx + 1]?.[0]?.startMs ?? page[page.length - 1].endMs + 420;
    return currentMs >= start - 40 && currentMs < nextStart - 20;
  });
  if (!activePage) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        right: 118, // Safe zone from Shorts right-side Like/Comment/Share buttons
        bottom: 330, // Safe zone above Shorts bottom title/audio bar
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      {activePage.map((word, idx) => {
        const nextStart = activePage[idx + 1]?.startMs;
        const endBoundary = nextStart !== undefined ? nextStart : word.endMs + 220;
        const isActive = currentMs >= word.startMs && currentMs < endBoundary;
        return (
          <span
            key={`${word.startMs}-${idx}`}
            style={{
              fontFamily: FONT,
              fontSize: 54,
              fontWeight: 950,
              letterSpacing: '-0.025em',
              textTransform: 'uppercase',
              color: isActive ? '#060A12' : '#FFFFFF',
              backgroundColor: isActive ? '#FACC15' : 'rgba(6,10,18,0.88)',
              border: isActive ? '2.5px solid #FEF08A' : '2px solid rgba(148,163,184,0.28)',
              padding: '8px 22px',
              borderRadius: 18,
              transform: isActive ? 'scale(1.09)' : 'scale(1)',
              boxShadow: isActive
                ? '0 0 34px rgba(250,204,21,0.58), 0 12px 28px rgba(0,0,0,0.6)'
                : '0 10px 26px rgba(0,0,0,0.55)',
              lineHeight: 1.08,
            }}
          >
            {word.text.trim()}
          </span>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* VARIANT 1: CLAUDE VS CHATGPT VS GEMINI                                     */
/* -------------------------------------------------------------------------- */
const VsHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 200 } });
  const models = [
    { name: 'Claude', sub: 'Writing & Code', col: '#D97757', icon: '✦' },
    { name: 'ChatGPT', sub: 'Voice & Drills', col: '#10A37F', icon: '◈' },
    { name: 'Gemini', sub: 'Google Ecosystem', col: '#38BDF8', icon: '✧' },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <BadgePill label="Stop Using 1 AI For Everything" color="#FACC15" solid />
      <div
        style={{
          fontSize: 82,
          fontWeight: 950,
          textAlign: 'center',
          lineHeight: 1.02,
          letterSpacing: '-0.04em',
          transform: `scale(${0.86 + slam * 0.14})`,
        }}
      >
        Pick the{' '}
        <span style={{ color: '#38BDF8' }}>Right AI</span>
        <br />
        <span style={{ color: '#FACC15' }}>Every Time</span>
      </div>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {models.map((m, i) => {
          const p = spring({ frame: Math.max(0, frame - 8 - i * 6), fps, config: { damping: 12, stiffness: 170 } });
          return (
            <div key={m.name} style={{ transform: `translateX(${(1 - p) * (i % 2 === 0 ? -90 : 90)}px)`, opacity: p }}>
              <NeonCard color={m.col} padding="24px 30px" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 22,
                    backgroundColor: `${m.col}28`,
                    border: `2.5px solid ${m.col}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 42,
                    color: m.col,
                    flexShrink: 0,
                  }}
                >
                  {m.icon}
                </div>
                <div>
                  <div style={{ fontSize: 42, fontWeight: 950, color: '#FFFFFF', lineHeight: 1.05 }}>{m.name}</div>
                  <div style={{ fontSize: 25, fontWeight: 700, color: m.col, marginTop: 4 }}>{m.sub}</div>
                </div>
              </NeonCard>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const VsClaude: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });
  const bar = interpolate(frame, [10, 80], [0, 96], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const spin = frame * 0.8;
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="#1 · Deep Work Winner" color="#D97757" />
      <NeonCard color="#D97757" padding={42} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div style={{ width: 136, height: 136, borderRadius: 34, backgroundColor: 'rgba(217,119,87,0.18)', border: '3px solid #D97757', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="96" height="96" viewBox="0 0 100 100" style={{ transform: `rotate(${spin}deg)` }}>
            {[0, 30, 60, 90, 120, 150].map((d) => (
              <rect key={d} x="45" y="10" width="10" height="80" rx="5" fill="#D97757" transform={`rotate(${d} 50 50)`} />
            ))}
          </svg>
        </div>
        <div style={{ fontSize: 64, fontWeight: 950, color: '#FFFFFF' }}>Claude</div>
        <div style={{ fontSize: 30, fontWeight: 700, color: '#FDBA74', textAlign: 'center', lineHeight: 1.3 }}>
          Long Docs · Deep Writing · Multi-File Coding
        </div>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
          {[
            { label: 'Natural Writing Quality', pct: bar },
            { label: 'Codebase Reasoning', pct: bar * 0.96 },
            { label: 'Messy Raw Research', pct: bar * 0.92 },
          ].map((row) => (
            <div key={row.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 800, marginBottom: 8 }}>
                <span>{row.label}</span>
                <span style={{ color: '#FDBA74', fontFamily: MONO }}>{Math.round(row.pct)}%</span>
              </div>
              <div style={{ width: '100%', height: 16, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
                <div style={{ width: `${row.pct}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #D97757, #FACC15)' }} />
              </div>
            </div>
          ))}
        </div>
      </NeonCard>
    </div>
  );
};

const VsChatGpt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });
  const bars = Array.from({ length: 18 }, (_, i) =>
    26 + Math.round(68 * Math.abs(Math.sin(frame * 0.24 + i * 0.55) * Math.cos(frame * 0.09 - i * 0.2)))
  );
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="#2 · Live Coach Winner" color="#10A37F" />
      <NeonCard color="#10A37F" padding={42} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <div style={{ fontSize: 64, fontWeight: 950, color: '#FFFFFF' }}>ChatGPT</div>
        <div style={{ fontSize: 30, fontWeight: 700, color: '#6EE7B7', textAlign: 'center', lineHeight: 1.3 }}>
          Voice Mode · Mock Interviews · Fast Brainstorms
        </div>
        {/* Animated Live Voice Waveform */}
        <div style={{ width: '100%', height: 148, borderRadius: 24, backgroundColor: 'rgba(6,10,18,0.82)', border: '2px solid rgba(16,163,127,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px' }}>
          {bars.map((h, i) => (
            <div key={i} style={{ width: 18, height: h, borderRadius: 999, background: 'linear-gradient(180deg, #34D399, #10A37F)' }} />
          ))}
        </div>
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ alignSelf: 'flex-start', padding: '16px 22px', borderRadius: '22px 22px 22px 6px', backgroundColor: 'rgba(16,163,127,0.2)', border: '2px solid #10A37F', fontSize: 24, fontWeight: 700, maxWidth: '88%' }}>
            "Act as a tough investor. Drill my pitch."
          </div>
          <div style={{ alignSelf: 'flex-end', padding: '16px 22px', borderRadius: '22px 22px 6px 22px', backgroundColor: 'rgba(255,255,255,0.08)', border: '2px solid rgba(148,163,184,0.35)', fontSize: 24, fontWeight: 700, maxWidth: '88%', color: '#E2E8F0' }}>
            "Interrupting you — prove the unit economics."
          </div>
        </div>
      </NeonCard>
    </div>
  );
};

const VsGemini: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });
  const apps = [
    { icon: '📄', name: 'Google Docs', col: '#60A5FA' },
    { icon: '🗂️', name: 'Google Drive', col: '#34D399' },
    { icon: '📅', name: 'Calendar', col: '#FBBF24' },
    { icon: '✉️', name: 'Gmail', col: '#FB7185' },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="#3 · Workspace Winner" color="#38BDF8" />
      <NeonCard color="#38BDF8" padding={42} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div style={{ fontSize: 64, fontWeight: 950, color: '#FFFFFF' }}>Gemini</div>
        <div style={{ fontSize: 30, fontWeight: 700, color: '#7DD3FC', textAlign: 'center', lineHeight: 1.3 }}>
          Live Search · Docs · Drive · Calendar Sync
        </div>
        <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
          {apps.map((a, i) => {
            const p = spring({ frame: Math.max(0, frame - 8 - i * 6), fps, config: { damping: 12, stiffness: 180 } });
            return (
              <div
                key={a.name}
                style={{
                  opacity: p,
                  transform: `scale(${0.86 + p * 0.14})`,
                  padding: '26px 20px',
                  borderRadius: 24,
                  backgroundColor: 'rgba(6,10,18,0.84)',
                  border: `2.5px solid ${a.col}99`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span style={{ fontSize: 48 }}>{a.icon}</span>
                <span style={{ fontSize: 25, fontWeight: 900, color: a.col }}>{a.name}</span>
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 800, color: '#34D399', padding: '12px 22px', borderRadius: 14, backgroundColor: 'rgba(52,211,153,0.14)', border: '1.5px solid #34D399' }}>
          ✓ CONNECTED LIVE WORKSPACE
        </div>
      </NeonCard>
    </div>
  );
};

const VsOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const rows = [
    { k: 'CLAUDE', v: 'Writing · Code · Deep Analysis', c: '#D97757' },
    { k: 'CHATGPT', v: 'Voice Mode · Live Prep · Ideas', c: '#10A37F' },
    { k: 'GEMINI', v: 'Docs · Drive · Gmail · Search', c: '#38BDF8' },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="⏸ Pause To Screenshot" color="#FACC15" solid />
      <NeonCard color="#FACC15" padding={36} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 40, fontWeight: 950, textAlign: 'center', color: '#FFFFFF', marginBottom: 4 }}>
          2027 AI Cheat Sheet
        </div>
        {rows.map((r) => (
          <div key={r.k} style={{ padding: '22px 24px', borderRadius: 20, backgroundColor: 'rgba(6,10,18,0.88)', border: `2.5px solid ${r.c}` }}>
            <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 900, color: r.c }}>{r.k}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#F8FAFC', marginTop: 4 }}>{r.v}</div>
          </div>
        ))}
      </NeonCard>
      <div style={{ fontSize: 30, fontWeight: 900, color: '#34D399' }}>
        Follow @Aawadallah · Daily AI Tips
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* VARIANT 2: CHATGPT MEMORY FULL & AUDIT FIX                                 */
/* -------------------------------------------------------------------------- */
const MemHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 1 + Math.sin(frame * 0.25) * 0.04;
  const pct = interpolate(frame, [0, 45], [64, 100], { extrapolateRight: 'clamp' });
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 190 } });
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, transform: `scale(${0.9 + enter * 0.1})` }}>
      <BadgePill label="⚠ Memory Warning" color="#FB7185" solid />
      <div style={{ fontSize: 78, fontWeight: 950, textAlign: 'center', lineHeight: 1.03, letterSpacing: '-0.04em' }}>
        ChatGPT Memory
        <br />
        <span style={{ color: '#FB7185' }}>FULL?</span> Fix It Fast.
      </div>
      <NeonCard color="#FB7185" padding={42} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <div style={{ position: 'relative', width: 280, height: 280, transform: `scale(${pulse})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="280" height="280" viewBox="0 0 280 280">
            <circle cx="140" cy="140" r="112" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="24" />
            <circle
              cx="140"
              cy="140"
              r="112"
              fill="none"
              stroke="#FB7185"
              strokeWidth="24"
              strokeLinecap="round"
              strokeDasharray="703"
              strokeDashoffset={703 * (1 - pct / 100)}
              transform="rotate(-90 140 140)"
            />
          </svg>
          <div style={{ position: 'absolute', textAlign: 'center' }}>
            <div style={{ fontFamily: MONO, fontSize: 64, fontWeight: 950, color: '#FB7185' }}>{Math.round(pct)}%</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#FDA4AF' }}>CLUTTERED</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          {['Old Job Title', 'Dead Project', 'Wrong Tone', 'Stale Goals'].map((tag) => (
            <span key={tag} style={{ fontSize: 23, fontWeight: 800, color: '#FDA4AF', padding: '10px 18px', borderRadius: 14, backgroundColor: 'rgba(251,113,133,0.16)', border: '2px solid rgba(251,113,133,0.6)' }}>
              ✗ {tag}
            </span>
          ))}
        </div>
      </NeonCard>
    </div>
  );
};

const MemPrompt: React.FC = () => {
  const frame = useCurrentFrame();
  const text =
    'Summarize everything you remember about my goals, tone, and active projects in under 400 words. Flag outdated assumptions so I can delete them.';
  const chars = Math.min(text.length, Math.floor(interpolate(frame, [4, 95], [0, text.length], { extrapolateRight: 'clamp' })));
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <BadgePill label="⏸ Pause To Copy Prompt" color="#FACC15" solid />
      <NeonCard color="#38BDF8" padding={38} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 900, color: '#7DD3FC' }}>
            STEP 1 · RUN THIS PROMPT
          </span>
          <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: '#34D399' }}>COPY-PASTE</span>
        </div>
        <div
          style={{
            padding: '28px 26px',
            borderRadius: 22,
            backgroundColor: 'rgba(6,10,18,0.9)',
            border: '2px solid rgba(56,189,248,0.55)',
            fontFamily: MONO,
            fontSize: 31,
            fontWeight: 700,
            color: '#F8FAFC',
            lineHeight: 1.48,
            minHeight: 330,
          }}
        >
          "{text.slice(0, chars)}
          <span style={{ display: 'inline-block', width: 12, height: 34, backgroundColor: frame % 16 < 8 ? '#FACC15' : 'transparent', verticalAlign: 'middle', marginLeft: 4 }} />
          {chars === text.length ? '"' : ''}
        </div>
        <div style={{ fontSize: 24, fontWeight: 800, color: '#94A3B8', textAlign: 'center' }}>
          Works in ChatGPT & Claude immediately
        </div>
      </NeonCard>
    </div>
  );
};

const MemScan: React.FC = () => {
  const frame = useCurrentFrame();
  const scanY = interpolate((frame % 70) / 70, [0, 1], [0, 100]);
  const items = [
    { label: 'Active 2027 SaaS Project', ok: true },
    { label: 'Old 2024 Internship Goal', ok: false },
    { label: 'Direct, Concise Writing Tone', ok: true },
    { label: 'Outdated Tech Stack Notes', ok: false },
    { label: 'Preferred Output Format', ok: true },
    { label: 'Duplicate Client Briefs', ok: false },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <BadgePill label="Step 2 · Purge Stale Facts" color="#A78BFA" />
      <NeonCard color="#A78BFA" padding={34} style={{ position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Animated Laser Scan Beam */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${scanY}%`,
            height: 6,
            background: 'linear-gradient(90deg, transparent, #38BDF8, #FACC15, transparent)',
            boxShadow: '0 0 28px #38BDF8',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        />
        {items.map((it, idx) => {
          const revealed = frame >= 8 + idx * 9;
          return (
            <div
              key={it.label}
              style={{
                padding: '20px 22px',
                borderRadius: 18,
                backgroundColor: revealed
                  ? it.ok
                    ? 'rgba(52,211,153,0.14)'
                    : 'rgba(251,113,133,0.14)'
                  : 'rgba(6,10,18,0.8)',
                border: `2px solid ${revealed ? (it.ok ? '#34D399' : '#FB7185') : 'rgba(148,163,184,0.22)'}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 27, fontWeight: 800, color: '#F8FAFC' }}>{it.label}</span>
              <span style={{ fontFamily: MONO, fontSize: 20, fontWeight: 900, color: it.ok ? '#34D399' : '#FB7185' }}>
                {revealed ? (it.ok ? '✓ KEEP' : '✗ DELETE') : '...'}
              </span>
            </div>
          );
        })}
      </NeonCard>
    </div>
  );
};

const MemOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const pkt = (frame % 48) / 48;
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
      <BadgePill label="Bonus · Move Between AIs" color="#34D399" solid />
      <NeonCard color="#34D399" padding={40} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div style={{ fontSize: 44, fontWeight: 950, textAlign: 'center', lineHeight: 1.12 }}>
          Portable Context
          <br />
          <span style={{ color: '#34D399' }}>In 10 Seconds</span>
        </div>
        <div style={{ width: '100%', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 0' }}>
          <div style={{ width: 220, padding: '26px 16px', borderRadius: 22, backgroundColor: 'rgba(16,163,127,0.18)', border: '2.5px solid #10A37F', textAlign: 'center', fontSize: 30, fontWeight: 950 }}>
            ChatGPT
          </div>
          <div style={{ flex: 1, height: 6, backgroundColor: 'rgba(148,163,184,0.28)', position: 'relative', margin: '0 14px', borderRadius: 999 }}>
            <div style={{ position: 'absolute', left: `${pkt * 90}%`, top: -9, width: 24, height: 24, borderRadius: '50%', backgroundColor: '#FACC15', boxShadow: '0 0 20px #FACC15' }} />
          </div>
          <div style={{ width: 220, padding: '26px 16px', borderRadius: 22, backgroundColor: 'rgba(217,119,87,0.18)', border: '2.5px solid #D97757', textAlign: 'center', fontSize: 30, fontWeight: 950 }}>
            Claude
          </div>
        </div>
        <div style={{ fontSize: 27, fontWeight: 700, color: '#CBD5E1', textAlign: 'center', lineHeight: 1.38 }}>
          Paste that clean 400-word summary into any new AI or project doc.
        </div>
      </NeonCard>
      <div style={{ fontSize: 30, fontWeight: 900, color: '#FACC15' }}>
        Save This & Follow @Aawadallah
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* VARIANT 3: HOSTILE AUDITOR PROMPT HACK                                     */
/* -------------------------------------------------------------------------- */
const AudHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const press = frame % 26 < 6 ? 6 : 0;
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 185 } });
  const clicks = Math.min(4, 1 + Math.floor(frame / 22));
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, transform: `scale(${0.9 + enter * 0.1})` }}>
      <BadgePill label="Stop Clicking Regenerate" color="#FB7185" solid />
      <div style={{ fontSize: 78, fontWeight: 950, textAlign: 'center', lineHeight: 1.03, letterSpacing: '-0.04em' }}>
        The <span style={{ color: '#FACC15' }}>Hostile Auditor</span>
        <br />
        Prompt Trick
      </div>
      <NeonCard color="#FB7185" padding={42} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div
          style={{
            padding: '28px 54px',
            borderRadius: 24,
            backgroundColor: press ? '#EF4444' : '#1E293B',
            border: '4px solid #FB7185',
            boxShadow: press ? '0 2px 0 #7F1D1D' : '0 10px 0 #7F1D1D',
            transform: `translateY(${press}px)`,
            fontSize: 40,
            fontWeight: 950,
            color: '#FFFFFF',
          }}
        >
          ↻ Regenerate (×{clicks})
        </div>
        <div style={{ fontFamily: MONO, fontSize: 26, fontWeight: 900, color: '#FDA4AF' }}>
          RESULT: STILL GENERIC AI FLUFF
        </div>
      </NeonCard>
    </div>
  );
};

const AudScan: React.FC = () => {
  const frame = useCurrentFrame();
  const flags = [
    { label: 'Unsupported Claim', fix: 'Cited or removed', col: '#FB7185' },
    { label: 'Logical Leap', fix: 'Step-by-step proof', col: '#FBBF24' },
    { label: 'Robotic Buzzwords', fix: 'Sharp human prose', col: '#38BDF8' },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <BadgePill label="Grade Its Own Homework" color="#FBBF24" />
      <NeonCard color="#FBBF24" padding={36} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <span style={{ fontSize: 32, fontWeight: 950, color: '#FFFFFF' }}>Hostile Auditor Pass</span>
          <span style={{ fontFamily: MONO, fontSize: 20, fontWeight: 900, color: '#FBBF24' }}>AUTO-FIX</span>
        </div>
        {flags.map((f, idx) => {
          const fixed = frame >= 24 + idx * 18;
          return (
            <div key={f.label} style={{ padding: '22px 24px', borderRadius: 20, backgroundColor: fixed ? 'rgba(52,211,153,0.14)' : 'rgba(6,10,18,0.85)', border: `2.5px solid ${fixed ? '#34D399' : f.col}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#FFFFFF' }}>{f.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: fixed ? '#6EE7B7' : '#94A3B8', marginTop: 4 }}>
                  {fixed ? `→ ${f.fix}` : 'Scanning draft...'}
                </div>
              </div>
              <span style={{ fontSize: 34, fontWeight: 900, color: fixed ? '#34D399' : f.col }}>
                {fixed ? '✓' : '⚠'}
              </span>
            </div>
          );
        })}
      </NeonCard>
    </div>
  );
};

const AudPrompt: React.FC = () => {
  const frame = useCurrentFrame();
  const lines = [
    '1. Complete the task normally.',
    '2. Switch roles to a strict, skeptical auditor. Flag unsupported claims, logic gaps, and AI filler.',
    '3. Rewrite once to eliminate every flaw.',
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <BadgePill label="⏸ Pause To Screenshot" color="#FACC15" solid />
      <NeonCard color="#38BDF8" padding={38} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 900, color: '#7DD3FC' }}>
          ADD THIS TO ANY PROMPT
        </div>
        {lines.map((line, i) => {
          const op = interpolate(frame, [i * 10, i * 10 + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          return (
            <div key={i} style={{ opacity: op, padding: '22px 24px', borderRadius: 20, backgroundColor: 'rgba(6,10,18,0.9)', border: '2px solid rgba(56,189,248,0.5)', fontFamily: MONO, fontSize: 28, fontWeight: 700, color: '#F8FAFC', lineHeight: 1.4 }}>
              {line}
            </div>
          );
        })}
      </NeonCard>
    </div>
  );
};

const AudOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const afterPct = interpolate(frame, [8, 52], [54, 96], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32 }}>
      <BadgePill label="Same Model · Better Output" color="#34D399" solid />
      <NeonCard color="#34D399" padding={42} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 800, marginBottom: 10 }}>
            <span style={{ color: '#FDA4AF' }}>Normal First Draft</span>
            <span style={{ fontFamily: MONO, color: '#FB7185' }}>54%</span>
          </div>
          <div style={{ width: '100%', height: 28, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
            <div style={{ width: '54%', height: '100%', backgroundColor: '#FB7185', borderRadius: 999 }} />
          </div>
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, fontWeight: 800, marginBottom: 10 }}>
            <span style={{ color: '#6EE7B7' }}>After Hostile Auditor</span>
            <span style={{ fontFamily: MONO, color: '#34D399' }}>{Math.round(afterPct)}%</span>
          </div>
          <div style={{ width: '100%', height: 28, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
            <div style={{ width: `${afterPct}%`, height: '100%', background: 'linear-gradient(90deg, #34D399, #FACC15)', borderRadius: 999 }} />
          </div>
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#E2E8F0', textAlign: 'center', lineHeight: 1.35 }}>
          Works on ChatGPT, Claude, Gemini & local LLMs.
        </div>
      </NeonCard>
      <div style={{ fontSize: 30, fontWeight: 900, color: '#FACC15' }}>
        Save This & Follow @Aawadallah
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* VARIANT 4: 3 AI PRIVACY TOGGLES (CHATGPT / CLAUDE / GEMINI)                */
/* -------------------------------------------------------------------------- */
const ToggleSwitch: React.FC<{
  on: boolean;
  progress: number; // 0 = ON (red/danger), 1 = OFF (green/protected)
  size?: 'sm' | 'lg';
}> = ({ on: _on, progress, size = 'lg' }) => {
  const w = size === 'lg' ? 168 : 96;
  const h = size === 'lg' ? 88 : 52;
  const knob = size === 'lg' ? 68 : 38;
  const pad = (h - knob) / 2;
  const left = interpolate(progress, [0, 1], [w - knob - pad, pad]);
  const bg = progress < 0.5 ? '#EF4444' : '#10B981';
  const glow = progress < 0.5 ? 'rgba(239,68,68,0.55)' : 'rgba(16,185,129,0.55)';
  return (
    <div
      style={{
        position: 'relative',
        width: w,
        height: h,
        borderRadius: 999,
        backgroundColor: bg,
        boxShadow: `0 0 28px ${glow}, inset 0 2px 8px rgba(0,0,0,0.35)`,
        border: '3px solid rgba(255,255,255,0.28)',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: pad - 3,
          left: left - 3,
          width: knob,
          height: knob,
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          fontSize: size === 'lg' ? 20 : 12,
          fontWeight: 900,
          color: progress < 0.5 ? '#DC2626' : '#059669',
        }}
      >
        {progress < 0.5 ? 'ON' : 'OFF'}
      </div>
    </div>
  );
};

const PrivHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 200 } });
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.22);
  const apps = [
    { name: 'ChatGPT', sub: 'Improve the model · ON', col: '#10A37F' },
    { name: 'Claude', sub: 'Help improve AI · ON', col: '#D97757' },
    { name: 'Gemini', sub: 'Keep Activity · ON', col: '#38BDF8' },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <BadgePill label="⚠ Default On Personal Plans" color="#FB7185" solid />
      <div
        style={{
          fontSize: 78,
          fontWeight: 950,
          textAlign: 'center',
          lineHeight: 1.03,
          letterSpacing: '-0.04em',
          transform: `scale(${0.86 + slam * 0.14})`,
        }}
      >
        Stop AI <span style={{ color: '#FB7185' }}>Training</span>
        <br />
        On <span style={{ color: '#FACC15' }}>Your Chats</span>
      </div>
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {apps.map((a, i) => {
          const p = spring({ frame: Math.max(0, frame - 8 - i * 6), fps, config: { damping: 12, stiffness: 175 } });
          return (
            <div key={a.name} style={{ opacity: p, transform: `translateX(${(1 - p) * (i % 2 === 0 ? -90 : 90)}px)` }}>
              <NeonCard
                color="#FB7185"
                padding="22px 28px"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      backgroundColor: '#FB7185',
                      opacity: pulse,
                      boxShadow: '0 0 18px #FB7185',
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div style={{ fontSize: 38, fontWeight: 950, color: '#FFFFFF', lineHeight: 1.06 }}>{a.name}</div>
                    <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 800, color: '#FDA4AF', marginTop: 4 }}>{a.sub}</div>
                  </div>
                </div>
                <ToggleSwitch on={true} progress={0} size="sm" />
              </NeonCard>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PrivChatGpt: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 165 } });
  const flip = spring({ frame: Math.max(0, frame - 28), fps, config: { damping: 12, stiffness: 140 } });
  const clampedFlip = Math.min(1, Math.max(0, flip));
  const isProtected = clampedFlip > 0.5;
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="#1 · ChatGPT Privacy" color="#10A37F" />
      <NeonCard color={isProtected ? '#10B981' : '#FB7185'} padding={40} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        <div style={{ fontFamily: MONO, fontSize: 23, fontWeight: 900, color: '#6EE7B7', padding: '12px 24px', borderRadius: 14, backgroundColor: 'rgba(16,163,127,0.14)', border: '1.5px solid rgba(16,163,127,0.55)' }}>
          Settings → Data controls
        </div>
        <div style={{ width: '100%', padding: '30px 28px', borderRadius: 26, backgroundColor: 'rgba(6,10,18,0.88)', border: `2.5px solid ${isProtected ? '#10B981' : '#EF4444'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 33, fontWeight: 950, color: '#FFFFFF', lineHeight: 1.18 }}>
              Improve the model
              <br />
              for everyone
            </div>
            <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 900, color: isProtected ? '#34D399' : '#FDA4AF', marginTop: 10 }}>
              {isProtected ? '✓ TRAINING OPTED OUT' : '⚠ TRAINING ENABLED'}
            </div>
          </div>
          <ToggleSwitch on={!isProtected} progress={clampedFlip} size="lg" />
        </div>
        <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ padding: '18px 16px', borderRadius: 20, backgroundColor: 'rgba(52,211,153,0.14)', border: '2px solid #34D399', textAlign: 'center' }}>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#34D399' }}>✓ History Stays</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#CBD5E1', marginTop: 4 }}>Sidebar untouched</div>
          </div>
          <div style={{ padding: '18px 16px', borderRadius: 20, backgroundColor: 'rgba(56,189,248,0.14)', border: '2px solid #38BDF8', textAlign: 'center' }}>
            <div style={{ fontSize: 26, fontWeight: 900, color: '#7DD3FC' }}>⏱ Temp Chat</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#CBD5E1', marginTop: 4 }}>30-day safety copy</div>
          </div>
        </div>
      </NeonCard>
    </div>
  );
};

const PrivClaude: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 165 } });
  const flip = Math.min(1, Math.max(0, spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 12, stiffness: 140 } })));
  const isProtected = flip > 0.5;
  const floatY = Math.sin(frame * 0.12) * 7;
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="#2 · Claude Privacy" color="#D97757" />
      <NeonCard color={isProtected ? '#D97757' : '#FB7185'} padding={40} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <div style={{ fontFamily: MONO, fontSize: 23, fontWeight: 900, color: '#FDBA74', padding: '12px 24px', borderRadius: 14, backgroundColor: 'rgba(217,119,87,0.14)', border: '1.5px solid rgba(217,119,87,0.55)' }}>
          Settings → Privacy
        </div>
        <div style={{ width: '100%', padding: '28px 26px', borderRadius: 26, backgroundColor: 'rgba(6,10,18,0.88)', border: `2.5px solid ${isProtected ? '#10B981' : '#EF4444'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 32, fontWeight: 950, color: '#FFFFFF', lineHeight: 1.18 }}>
              Help improve our
              <br />
              AI models
            </div>
            <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 900, color: isProtected ? '#34D399' : '#FDA4AF', marginTop: 8 }}>
              {isProtected ? '✓ OPTED OUT' : '⚠ ON BY DEFAULT'}
            </div>
          </div>
          <ToggleSwitch on={!isProtected} progress={flip} size="lg" />
        </div>
        {/* Ghost Icon Incognito Chat Callout */}
        <div style={{ width: '100%', padding: '24px 26px', borderRadius: 24, backgroundColor: 'rgba(15,23,42,0.92)', border: '2.5px solid #A78BFA', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 0 32px rgba(167,139,250,0.28)' }}>
          <div style={{ width: 88, height: 88, borderRadius: 22, backgroundColor: 'rgba(167,139,250,0.18)', border: '2px solid #A78BFA', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transform: `translateY(${floatY}px)` }}>
            <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
              <path d="M32 8C19.85 8 10 17.85 10 30V54L18 48L25 54L32 48L39 54L46 48L54 54V30C54 17.85 44.15 8 32 8Z" fill="#E9D5FF" stroke="#A78BFA" strokeWidth="3.5" strokeLinejoin="round" />
              <circle cx="24" cy="29" r="4" fill="#1E1B4B" />
              <circle cx="40" cy="29" r="4" fill="#1E1B4B" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 30, fontWeight: 950, color: '#FFFFFF' }}>Or Tap Ghost Icon</div>
            <div style={{ fontSize: 23, fontWeight: 700, color: '#C4B5FD', marginTop: 4, lineHeight: 1.25 }}>
              Incognito Chat: no history, no memory, no training
            </div>
          </div>
        </div>
      </NeonCard>
    </div>
  );
};

const PrivGemini: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 165 } });
  const flip = Math.min(1, Math.max(0, spring({ frame: Math.max(0, frame - 22), fps, config: { damping: 12, stiffness: 140 } })));
  const isProtected = flip > 0.5;
  const retainPct = interpolate(frame, [26, 86], [0, 96], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="#3 · Gemini Privacy" color="#38BDF8" />
      <NeonCard color="#38BDF8" padding={40} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
        <div style={{ fontFamily: MONO, fontSize: 23, fontWeight: 900, color: '#7DD3FC', padding: '12px 24px', borderRadius: 14, backgroundColor: 'rgba(56,189,248,0.14)', border: '1.5px solid rgba(56,189,248,0.55)' }}>
          Gemini Apps Privacy Hub
        </div>
        <div style={{ width: '100%', padding: '28px 26px', borderRadius: 26, backgroundColor: 'rgba(6,10,18,0.88)', border: `2.5px solid ${isProtected ? '#10B981' : '#EF4444'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 36, fontWeight: 950, color: '#FFFFFF', lineHeight: 1.15 }}>
              Keep Activity
            </div>
            <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 900, color: isProtected ? '#34D399' : '#FDA4AF', marginTop: 8 }}>
              {isProtected ? '✓ TURN OFF FOR NEW CHATS' : '⚠ SAVES & REVIEWS ON'}
            </div>
          </div>
          <ToggleSwitch on={!isProtected} progress={flip} size="lg" />
        </div>
        {/* Retention warning comparison */}
        <div style={{ width: '100%', padding: '24px 26px', borderRadius: 24, backgroundColor: 'rgba(6,10,18,0.86)', border: '2px solid rgba(251,191,36,0.65)', display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontFamily: MONO, fontSize: 20, fontWeight: 900, color: '#FBBF24' }}>
            ⚠ WHY IT MATTERS
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 23, fontWeight: 800, marginBottom: 8 }}>
              <span style={{ color: '#CBD5E1' }}>Deleted From History</span>
              <span style={{ fontFamily: MONO, color: '#34D399' }}>Instant</span>
            </div>
            <div style={{ width: '100%', height: 18, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
              <div style={{ width: '14%', height: '100%', borderRadius: 999, backgroundColor: '#34D399' }} />
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 23, fontWeight: 800, marginBottom: 8 }}>
              <span style={{ color: '#FDE68A' }}>Human-Reviewed Copy</span>
              <span style={{ fontFamily: MONO, color: '#FBBF24' }}>UP TO 3 YEARS</span>
            </div>
            <div style={{ width: '100%', height: 18, borderRadius: 999, backgroundColor: 'rgba(148,163,184,0.18)', overflow: 'hidden' }}>
              <div style={{ width: `${retainPct}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #FBBF24, #FB7185)' }} />
            </div>
          </div>
        </div>
      </NeonCard>
    </div>
  );
};

const PrivOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const rows = [
    { app: 'CHATGPT', path: 'Settings → Data controls → OFF', c: '#10A37F' },
    { app: 'CLAUDE', path: 'Settings → Privacy → OFF (or 👻)', c: '#D97757' },
    { app: 'GEMINI', path: 'Keep Activity → OFF', c: '#38BDF8' },
  ];
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <BadgePill label="⏸ Pause To Screenshot" color="#FACC15" solid />
      <NeonCard color="#FACC15" padding={34} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: 38, fontWeight: 950, textAlign: 'center', color: '#FFFFFF', marginBottom: 2 }}>
          AI Privacy Cheat Sheet
        </div>
        {rows.map((r) => (
          <div key={r.app} style={{ padding: '20px 22px', borderRadius: 20, backgroundColor: 'rgba(6,10,18,0.88)', border: `2.5px solid ${r.c}` }}>
            <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 900, color: r.c }}>{r.app}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: '#F8FAFC', marginTop: 4 }}>{r.path}</div>
          </div>
        ))}
        <div style={{ padding: '16px 20px', borderRadius: 16, backgroundColor: 'rgba(251,191,36,0.14)', border: '2px solid #FBBF24', textAlign: 'center', fontSize: 23, fontWeight: 800, color: '#FDE68A' }}>
          ⚠ Skip 👍 / 👎 feedback on sensitive chats
        </div>
      </NeonCard>
      <div style={{ fontSize: 30, fontWeight: 900, color: '#34D399' }}>
        Follow @Aawadallah · Daily AI Tips
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
const PALETTES: Record<UltraShortProps['variant'], { orb1: string; orb2: string; accent: string }> = {
  'vs-models': { orb1: 'rgba(217,119,87,0.34)', orb2: 'rgba(56,189,248,0.32)', accent: '#38BDF8' },
  'memory-fix': { orb1: 'rgba(167,139,250,0.34)', orb2: 'rgba(251,113,133,0.30)', accent: '#A78BFA' },
  'hostile-auditor': { orb1: 'rgba(250,204,21,0.28)', orb2: 'rgba(52,211,153,0.30)', accent: '#FACC15' },
  'privacy-toggles': { orb1: 'rgba(251,113,133,0.32)', orb2: 'rgba(16,185,129,0.28)', accent: '#10B981' },
};

export const UltraShort: React.FC<UltraShortProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const totalSec = durationInFrames / fps;
  const pal = PALETTES[props.variant];

  const defaultScenes =
    props.variant === 'vs-models' || props.variant === 'privacy-toggles'
      ? [
          { id: 'hook', startSec: 0, endSec: totalSec * 0.16 },
          { id: 's1', startSec: totalSec * 0.16, endSec: totalSec * 0.38 },
          { id: 's2', startSec: totalSec * 0.38, endSec: totalSec * 0.6 },
          { id: 's3', startSec: totalSec * 0.6, endSec: totalSec * 0.82 },
          { id: 'outro', startSec: totalSec * 0.82, endSec: totalSec },
        ]
      : [
          { id: 'hook', startSec: 0, endSec: totalSec * 0.2 },
          { id: 's1', startSec: totalSec * 0.2, endSec: totalSec * 0.48 },
          { id: 's2', startSec: totalSec * 0.48, endSec: totalSec * 0.76 },
          { id: 'outro', startSec: totalSec * 0.76, endSec: totalSec },
        ];

  const scenes = props.scenes && props.scenes.length >= 4 ? props.scenes : defaultScenes;

  const renderScene = (id: string) => {
    if (props.variant === 'vs-models') {
      if (id === 'hook') return <VsHook />;
      if (id === 's1') return <VsClaude />;
      if (id === 's2') return <VsChatGpt />;
      if (id === 's3') return <VsGemini />;
      return <VsOutro />;
    }
    if (props.variant === 'privacy-toggles') {
      if (id === 'hook') return <PrivHook />;
      if (id === 's1') return <PrivChatGpt />;
      if (id === 's2') return <PrivClaude />;
      if (id === 's3') return <PrivGemini />;
      return <PrivOutro />;
    }
    if (props.variant === 'memory-fix') {
      if (id === 'hook') return <MemHook />;
      if (id === 's1') return <MemPrompt />;
      if (id === 's2') return <MemScan />;
      return <MemOutro />;
    }
    if (id === 'hook') return <AudHook />;
    if (id === 's1') return <AudScan />;
    if (id === 's2') return <AudPrompt />;
    return <AudOutro />;
  };

  return (
    <UltraCanvas
      orb1={pal.orb1}
      orb2={pal.orb2}
      accent={pal.accent}
      brandHandle={props.brandHandle || '@Aawadallah'}
    >
      {props.audioFile && <Audio src={staticFile(props.audioFile)} volume={1.0} />}
      {props.bgmFile && <Audio src={staticFile(props.bgmFile)} volume={0.28} />}

      {scenes.map((sc, idx) => {
        const from = Math.round(sc.startSec * fps);
        const end = idx === scenes.length - 1 ? durationInFrames : Math.round(scenes[idx + 1].startSec * fps);
        const dur = Math.max(12, end - from);
        return (
          <Sequence key={sc.id} from={from} durationInFrames={dur}>
            <SceneWrap durationInFrames={dur} isFirst={idx === 0} isLast={idx === scenes.length - 1}>
              {renderScene(sc.id)}
            </SceneWrap>
          </Sequence>
        );
      })}

      {props.showCaptions !== false && <ShortCaptions captions={props.captions} />}
    </UltraCanvas>
  );
};
