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

const ESPRESSO_BG = '#0C0704';
const AMBER = '#F59E0B';
const CREMA = '#FCD34D';
const COPPER = '#FB923C';
const ROAST_CARD = 'linear-gradient(180deg, rgba(33, 19, 11, 0.94) 0%, rgba(16, 9, 5, 0.96) 100%)';

export const CoffeeShortSceneTimingSchema = z.object({
  id: z.string(),
  startSec: z.number(),
  endSec: z.number(),
});

export const CoffeeShortPropsSchema = z.object({
  slug: z.string(),
  composition: z.string().optional(),
  variant: z.enum(['high-pour-science', 'moka-pot-physics']).default('high-pour-science'),
  lang: z.enum(['en', 'ar']).default('en'),
  style: z.enum(['dark', 'neobrutalist']).default('dark'),
  showCaptions: z.boolean().default(true),
  brandHandle: z.string().default('@Aawadallah'),
  brandBadge: z.string().default('A'),
  headerPill: z.string().default('COFFEE SCIENCE'),
  audioFile: z.string().optional(),
  bgmFile: z.string().optional(),
  durationInSeconds: z.number().default(34),
  captions: z.array(CaptionWordSchema).default([]),
  scenes: z.array(CoffeeShortSceneTimingSchema).optional(),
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

export type CoffeeShortProps = z.infer<typeof CoffeeShortPropsSchema>;

/* -------------------------------------------------------------------------- */
/* WARM ESPRESSO / AMBER STUDIO CHROME                                        */
/* -------------------------------------------------------------------------- */
const CoffeeCanvas: React.FC<{
  brandHandle: string;
  headerPill: string;
  children: React.ReactNode;
}> = ({ brandHandle, headerPill, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: 'clamp',
  });
  const driftX = Math.sin(frame * 0.028) * 42;
  const driftY = Math.cos(frame * 0.022) * 36;
  const gridShift = (frame * 0.55) % 52;

  const sparks = [
    { x: 130, y: 290, s: 4, sp: 0.042 },
    { x: 930, y: 390, s: 3.5, sp: 0.036 },
    { x: 210, y: 1200, s: 4.5, sp: 0.031 },
    { x: 870, y: 1340, s: 3.5, sp: 0.04 },
    { x: 540, y: 230, s: 3, sp: 0.048 },
    { x: 770, y: 740, s: 3.2, sp: 0.033 },
    { x: 110, y: 860, s: 3.5, sp: 0.044 },
    { x: 640, y: 1460, s: 3, sp: 0.038 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ESPRESSO_BG,
        fontFamily: FONT,
        color: '#FFFBEB',
        overflow: 'hidden',
      }}
    >
      {/* Warm Espresso & Amber Aurora Orbs */}
      <div
        style={{
          position: 'absolute',
          width: 920,
          height: 920,
          borderRadius: '50%',
          top: -240 + driftY,
          left: -190 + driftX,
          background: 'radial-gradient(circle, rgba(217,119,6,0.34) 0%, transparent 66%)',
          filter: 'blur(28px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 880,
          height: 880,
          borderRadius: '50%',
          bottom: -210 - driftY,
          right: -190 - driftX,
          background: 'radial-gradient(circle, rgba(234,88,12,0.28) 0%, transparent 68%)',
          filter: 'blur(32px)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 620,
          height: 620,
          borderRadius: '50%',
          top: '38%',
          left: '22%',
          background: 'radial-gradient(circle, rgba(120,53,15,0.28) 0%, transparent 65%)',
          filter: 'blur(38px)',
          pointerEvents: 'none',
        }}
      />

      {/* Precision Warm Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -52,
          backgroundImage:
            'linear-gradient(to right, rgba(251,191,36,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(251,191,36,0.055) 1px, transparent 1px)',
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
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(5,2,1,0.82) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Ambient Aroma / Ember Sparks */}
      {sparks.map((p, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: p.x + Math.cos(frame * p.sp + idx) * 20,
            top: p.y + Math.sin(frame * p.sp * 1.1 + idx * 1.5) * 26 - ((frame * 0.4 + idx * 25) % 90),
            width: p.s * 2,
            height: p.s * 2,
            borderRadius: '50%',
            backgroundColor: idx % 2 === 0 ? AMBER : CREMA,
            opacity: 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(frame * 0.08 + idx)),
            boxShadow: `0 0 12px ${AMBER}`,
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
              backgroundColor: 'rgba(24,14,8,0.9)',
              border: '2px solid rgba(251,191,36,0.32)',
              boxShadow: '0 10px 28px rgba(0,0,0,0.55)',
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(252,211,77,0.4)',
                backgroundColor: '#1C110A',
              }}
            >
              <Img
                src={staticFile('logo.png')}
                style={{ width: '112%', height: '112%', objectFit: 'cover' }}
              />
            </div>
            <span style={{ fontSize: 25, fontWeight: 900, color: '#FFFBEB', letterSpacing: '-0.02em' }}>
              {brandHandle}
            </span>
          </div>

          <div
            style={{
              fontFamily: MONO,
              fontSize: 19,
              fontWeight: 900,
              color: CREMA,
              padding: '9px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(245,158,11,0.16)',
              border: '2px solid rgba(245,158,11,0.72)',
              letterSpacing: '0.06em',
            }}
          >
            ☕ {headerPill}
          </div>
        </div>

        {/* Amber Progress Bar */}
        <div
          style={{
            width: '100%',
            height: 8,
            borderRadius: 999,
            backgroundColor: 'rgba(251,191,36,0.16)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, #EA580C, ${AMBER}, ${CREMA})`,
              boxShadow: `0 0 18px ${AMBER}`,
            }}
          />
        </div>
      </div>

      {children}

      {/* Top accent hairline */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: `linear-gradient(90deg, transparent, ${COPPER}, ${CREMA}, transparent)`,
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
    : interpolate(frame, [0, 7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeOut = isLast
    ? 1
    : interpolate(frame, [Math.max(1, durationInFrames - 7), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const push = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.024], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
        transform: `scale(${push})`,
        paddingTop: 205,
        paddingBottom: 495,
        paddingLeft: 54,
        paddingRight: 54,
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

const AmberCard: React.FC<{
  color?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
  padding?: string | number;
}> = ({ color = AMBER, children, style, padding = 34 }) => (
  <div
    style={{
      width: '100%',
      background: ROAST_CARD,
      border: `2.5px solid ${color}AA`,
      borderRadius: 34,
      padding,
      boxShadow: `0 28px 72px rgba(0,0,0,0.78), 0 0 48px -12px ${color}55, 0 1px 0 rgba(255,251,235,0.08) inset`,
      ...style,
    }}
  >
    {children}
  </div>
);

const PillBadge: React.FC<{ label: string; color?: string; solid?: boolean }> = ({
  label,
  color = AMBER,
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
      color: solid ? '#0C0704' : color,
      fontSize: 23,
      fontWeight: 900,
      letterSpacing: '0.07em',
      textTransform: 'uppercase',
      boxShadow: `0 0 30px ${color}44`,
    }}
  >
    {label}
  </div>
);

const KaraokeCaptions: React.FC<{ captions: z.infer<typeof CaptionWordSchema>[] }> = ({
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
        right: 118, // Safe zone from Shorts right-side buttons
        bottom: 330, // Safe zone above Shorts bottom UI bar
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
              fontSize: 52,
              fontWeight: 950,
              letterSpacing: '-0.025em',
              textTransform: 'uppercase',
              color: isActive ? '#0C0704' : '#FFFBEB',
              backgroundColor: isActive ? CREMA : 'rgba(18,10,6,0.9)',
              border: isActive ? '2.5px solid #FEF3C7' : '2px solid rgba(251,191,36,0.28)',
              padding: '8px 22px',
              borderRadius: 18,
              transform: isActive ? 'scale(1.09)' : 'scale(1)',
              boxShadow: isActive
                ? '0 0 34px rgba(245,158,11,0.62), 0 12px 28px rgba(0,0,0,0.6)'
                : '0 10px 26px rgba(0,0,0,0.58)',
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
/* SCENE 1: HOOK — STOP POURING LOW                                           */
/* -------------------------------------------------------------------------- */
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 200 } });
  const sway = Math.sin(frame * 0.16) * 4;
  const mixPulse = 0.5 + 0.5 * Math.sin(frame * 0.2);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <PillBadge label="UPenn · Physics of Fluids" color={AMBER} solid />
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
        Stop Pouring Your
        <br />
        V60 <span style={{ color: '#FB7185' }}>Too Close</span>
      </div>

      {/* Side-by-side Low vs High Pour Comparison */}
      <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Low Pour Card */}
        <AmberCard color="#FB7185" padding="26px 20px" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ fontFamily: MONO, fontSize: 19, fontWeight: 900, color: '#FDA4AF' }}>
            LOW POUR · 5 CM
          </div>
          <svg width="240" height="230" viewBox="0 0 240 230">
            {/* Kettle spout close */}
            <path d="M 32 72 Q 72 72 118 96" stroke="#94A3B8" strokeWidth="9" strokeLinecap="round" fill="none" />
            <rect x="114" y="96" width="6" height="44" rx="3" fill="#FDA4AF" opacity="0.8" />
            {/* V60 cone */}
            <polygon points="48,118 192,118 134,212 106,212" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.45)" strokeWidth="4" />
            {/* Coffee bed barely disturbed */}
            <polygon points="75,156 165,156 131,208 109,208" fill="#451A03" />
            <ellipse cx="117" cy="156" rx="18" ry="5" fill="#78350F" />
          </svg>
          <div style={{ fontSize: 25, fontWeight: 900, color: '#FDA4AF', textAlign: 'center' }}>
            Weak Bed Mixing
          </div>
        </AmberCard>

        {/* High Pour Card */}
        <AmberCard color="#34D399" padding="26px 20px" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ fontFamily: MONO, fontSize: 19, fontWeight: 900, color: '#6EE7B7' }}>
            HIGH POUR · 18 CM
          </div>
          <svg width="240" height="230" viewBox="0 0 240 230">
            {/* Kettle spout elevated */}
            <path d="M 28 20 Q 72 20 118 36" stroke="#FCD34D" strokeWidth="9" strokeLinecap="round" fill="none" />
            {/* Steady laminar stream */}
            <rect x={115 + sway * 0.25} y="36" width="7" height="122" rx="3.5" fill="#FBBF24" />
            {/* V60 cone */}
            <polygon points="48,118 192,118 134,212 106,212" fill="rgba(245,158,11,0.09)" stroke="#FCD34D" strokeWidth="4" />
            {/* Coffee bed with glowing avalanche swirl */}
            <polygon points="75,156 165,156 131,208 109,208" fill="#78350F" />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const ang = frame * 0.14 + i * 1.05;
              const cx = 119 + Math.cos(ang) * (14 + (i % 2) * 14);
              const cy = 172 + Math.sin(ang) * 12;
              return <circle key={i} cx={cx} cy={cy} r={4.5} fill={i % 2 === 0 ? CREMA : COPPER} opacity={0.7 + 0.3 * mixPulse} />;
            })}
          </svg>
          <div style={{ fontSize: 25, fontWeight: 900, color: '#6EE7B7', textAlign: 'center' }}>
            Avalanche Mixing ✓
          </div>
        </AmberCard>
      </div>

      <div style={{ fontSize: 29, fontWeight: 900, color: CREMA, textAlign: 'center' }}>
        Same kettle · Same beans · Better extraction
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 2: ANIMATED POUR HEIGHT GAUGE (15–20 CM SWEET SPOT)                  */
/* -------------------------------------------------------------------------- */
const HeightGaugeScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 165 } });
  // Animate kettle rising smoothly from low (6cm) up into sweet spot (18cm)
  const heightCm = interpolate(frame, [6, 52], [6, 18], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const kettleY = interpolate(heightCm, [0, 34], [520, 42], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const isSweetSpot = heightCm >= 14.5 && heightCm <= 22;
  const dropletMode = frame > 142;
  const shownCm = dropletMode ? 32 : heightCm;
  const displayY = dropletMode ? 76 : kettleY;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: enter }}>
      <PillBadge label="Gooseneck Height Rule" color={COPPER} />
      <AmberCard color={AMBER} padding="34px 36px" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 34, fontWeight: 950, color: '#FFFBEB' }}>Pour Height Sweet Spot</span>
          <span style={{ fontFamily: MONO, fontSize: 34, fontWeight: 950, color: dropletMode ? '#FB7185' : isSweetSpot ? '#34D399' : CREMA }}>
            {Math.round(shownCm)} cm
          </span>
        </div>

        {/* Ruler + Animated Kettle + Stream */}
        <div style={{ position: 'relative', width: '100%', height: 590, borderRadius: 24, backgroundColor: 'rgba(10,5,2,0.85)', border: '2px solid rgba(251,191,36,0.28)', overflow: 'hidden' }}>
          {/* Danger Zone Top: 30+ cm */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 118, backgroundColor: 'rgba(244,63,94,0.14)', borderBottom: '2px dashed rgba(251,113,133,0.65)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', paddingRight: 26 }}>
            <span style={{ fontFamily: MONO, fontSize: 21, fontWeight: 900, color: '#FDA4AF' }}>30+ CM · BREAKS INTO DROPLETS ✗</span>
          </div>

          {/* Sweet Spot Zone: 15–20 cm */}
          <div style={{ position: 'absolute', top: 205, left: 0, right: 0, height: 120, backgroundColor: 'rgba(52,211,153,0.15)', borderTop: '2.5px solid #34D399', borderBottom: '2.5px solid #34D399', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', paddingRight: 26 }}>
            <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 900, color: '#6EE7B7' }}>15–20 CM · LAMINAR SWEET SPOT ✓</span>
          </div>

          {/* Ruler ticks on left */}
          {[35, 30, 25, 20, 15, 10, 5, 0].map((cm) => {
            const top = interpolate(cm, [0, 35], [470, 32]);
            return (
              <div key={cm} style={{ position: 'absolute', left: 22, top, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: cm % 10 === 0 ? 32 : 18, height: 3, backgroundColor: cm === 30 ? '#FB7185' : cm === 20 || cm === 15 ? '#34D399' : 'rgba(255,251,235,0.35)' }} />
                <span style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: cm === 30 ? '#FDA4AF' : cm === 20 || cm === 15 ? '#6EE7B7' : '#A8A29E' }}>
                  {cm}
                </span>
              </div>
            );
          })}

          {/* Animated Kettle + Stream SVG */}
          <svg width="860" height="590" viewBox="0 0 860 590" style={{ position: 'absolute', inset: 0 }}>
            {/* Kettle body + gooseneck */}
            <g transform={`translate(170, ${displayY})`}>
              <rect x="-56" y="-22" width="84" height="58" rx="14" fill="#292524" stroke="#FCD34D" strokeWidth="3.5" />
              <path d="M 28 24 C 82 24, 96 -14, 156 -8" stroke="#FCD34D" strokeWidth="10" strokeLinecap="round" fill="none" />
              <circle cx="-14" cy="-26" r="8" fill="#F59E0B" />
            </g>

            {/* Unbroken Laminar Stream or Breaking Droplets */}
            {!dropletMode ? (
              <rect
                x="323"
                y={displayY - 4}
                width="10"
                height={Math.max(40, 466 - (displayY - 4))}
                rx="5"
                fill="url(#amberStream)"
              />
            ) : (
              [0, 1, 2, 3, 4, 5, 6].map((i) => {
                const y = displayY + 48 + ((frame * 14 + i * 54) % 340);
                const x = 328 + Math.sin(i * 2.1 + frame * 0.3) * 14;
                return <ellipse key={i} cx={x} cy={y} rx={6} ry={12} fill="#FDA4AF" />;
              })
            )}

            <defs>
              <linearGradient id="amberStream" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEF3C7" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#EA580C" />
              </linearGradient>
            </defs>

            {/* V60 Cone sitting at 0 cm */}
            <polygon points="222,438 434,438 358,560 298,560" fill="rgba(255,251,235,0.06)" stroke="#FCD34D" strokeWidth="4.5" />
            <polygon points="256,472 400,472 352,554 304,554" fill="#5C2D0C" />
            {/* Splash rings at impact */}
            <ellipse
              cx="328"
              cy="472"
              rx={16 + (frame % 18) * 2.2}
              ry={4 + (frame % 18) * 0.4}
              fill="none"
              stroke={CREMA}
              strokeWidth="2.5"
              opacity={Math.max(0, 1 - (frame % 18) / 18)}
            />
          </svg>
        </div>

        <div style={{ fontSize: 25, fontWeight: 800, color: '#FDE68A', textAlign: 'center' }}>
          Keep the stream steady, glossy & unbroken all the way down
        </div>
      </AmberCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 3: AVALANCHE PHYSICS INSIDE THE CONE                                 */
/* -------------------------------------------------------------------------- */
const AvalancheScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const mixPct = interpolate(frame, [6, 95], [44, 96], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const particles = Array.from({ length: 24 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const t = ((frame * 0.032 + i * 0.13) % 1);
    // Dig down center, sweep outward along cone wall, cascade back in ("avalanche")
    const x = 350 + side * Math.sin(t * Math.PI) * (24 + (i % 4) * 24);
    const y = 265 + t * 190 - Math.sin(t * Math.PI) * 58;
    return { x, y, r: 5 + (i % 3) * 2.5, gold: i % 3 === 0 };
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: enter }}>
      <PillBadge label="The Mini-Avalanche Effect" color={CREMA} solid />
      <AmberCard color={AMBER} padding={34} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ fontSize: 38, fontWeight: 950, textAlign: 'center', color: '#FFFBEB' }}>
          Deep-Bed Recirculation
        </div>

        {/* Laser Cross-Section V60 Animation */}
        <div style={{ width: '100%', height: 470, borderRadius: 24, backgroundColor: '#0A0503', border: '2px solid rgba(252,211,77,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
          <svg width="700" height="470" viewBox="0 0 700 470">
            {/* Subtle laser sheet glow */}
            <rect x="310" y="0" width="80" height="470" fill="url(#laser)" opacity="0.22" />
            <defs>
              <linearGradient id="laser" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="transparent" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
              <linearGradient id="bedGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#92400E" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>

            {/* Incoming Laminar Jet */}
            <rect x="342" y="0" width="16" height="252" rx="8" fill="#FBBF24" />
            <path d="M 350 250 L 350 385" stroke="#FEF3C7" strokeWidth="5" strokeDasharray="10 10" strokeDashoffset={-frame * 4} opacity="0.7" />

            {/* Curved recirculation flow arrows */}
            <path d="M 332 390 Q 260 365 256 275" fill="none" stroke={CREMA} strokeWidth="3.5" strokeDasharray="8 8" strokeDashoffset={-frame * 2.5} opacity="0.75" />
            <path d="M 368 390 Q 440 365 444 275" fill="none" stroke={CREMA} strokeWidth="3.5" strokeDasharray="8 8" strokeDashoffset={-frame * 2.5} opacity="0.75" />

            {/* Glass V60 Cone */}
            <polygon points="150,150 550,150 398,430 302,430" fill="rgba(245,158,11,0.06)" stroke="#FCD34D" strokeWidth="5" />
            {/* Slurry / Coffee Bed */}
            <polygon points="210,255 490,255 394,424 306,424" fill="url(#bedGrad)" opacity="0.82" />

            {/* Animated avalanche coffee particles */}
            {particles.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={pt.r}
                fill={pt.gold ? CREMA : '#FB923C'}
                opacity="0.92"
              />
            ))}

            {/* Impact Crater Highlight */}
            <ellipse cx="350" cy="256" rx="46" ry="12" fill="rgba(254,243,199,0.22)" stroke={CREMA} strokeWidth="2.5" />
          </svg>
        </div>

        {/* Live Animated Extraction / Mixing Bar */}
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 25, fontWeight: 900, marginBottom: 10 }}>
            <span style={{ color: '#FDE68A' }}>Bed Mixing & Contact</span>
            <span style={{ fontFamily: MONO, color: '#34D399' }}>{Math.round(mixPct)}%</span>
          </div>
          <div style={{ width: '100%', height: 22, borderRadius: 999, backgroundColor: 'rgba(251,191,36,0.16)', overflow: 'hidden' }}>
            <div style={{ width: `${mixPct}%`, height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${COPPER}, ${AMBER}, #34D399)` }} />
          </div>
        </div>
      </AmberCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 4: DOSE SAVINGS — 20G TO 18G (−10% BEANS)                            */
/* -------------------------------------------------------------------------- */
const DoseSavingsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const dose = interpolate(frame, [95, 165], [20.0, 18.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pctSaved = interpolate(frame, [95, 165], [0, 10], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter }}>
      <PillBadge label="Use ~10% Fewer Beans" color="#34D399" solid />

      <AmberCard color="#34D399" padding={40} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        {/* Giant Animated Bean Dose Counter */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span style={{ fontFamily: MONO, fontSize: 122, fontWeight: 950, color: '#FFFBEB', lineHeight: 1 }}>
            {dose.toFixed(1)}g
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 32,
              fontWeight: 950,
              color: '#0C0704',
              backgroundColor: '#34D399',
              padding: '10px 20px',
              borderRadius: 16,
            }}
          >
            −{Math.round(pctSaved)}%
          </span>
        </div>

        <div style={{ fontSize: 28, fontWeight: 800, color: '#A7F3D0', textAlign: 'center' }}>
          Same bold cup strength · Less wasted coffee
        </div>

        {/* Comparison Bars */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 800, marginBottom: 8 }}>
              <span style={{ color: '#D6D3D1' }}>Low Pour · 20g Dose</span>
              <span style={{ fontFamily: MONO, color: '#FDE68A' }}>100% Strength</span>
            </div>
            <div style={{ width: '100%', height: 28, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' }}>
              <div style={{ width: '100%', height: '100%', borderRadius: 999, backgroundColor: '#78716C' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 900, marginBottom: 8 }}>
              <span style={{ color: '#6EE7B7' }}>High Laminar Pour · 18g Dose</span>
              <span style={{ fontFamily: MONO, color: '#34D399' }}>100% Strength ✓</span>
            </div>
            <div style={{ width: '100%', height: 28, borderRadius: 999, backgroundColor: 'rgba(52,211,153,0.14)', overflow: 'hidden' }}>
              <div style={{ width: `${interpolate(frame, [30, 165], [52, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #F59E0B, #34D399)' }} />
            </div>
          </div>
        </div>

        <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 800, color: '#FDE68A', padding: '12px 20px', borderRadius: 14, backgroundColor: 'rgba(245,158,11,0.12)', border: '1.5px solid rgba(245,158,11,0.5)' }}>
          18g : 300g water ≈ 1:16.7 golden ratio
        </div>
      </AmberCard>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* SCENE 5: 3-LINE PAUSE-TO-SCREENSHOT CARD                                   */
/* -------------------------------------------------------------------------- */
const ScreenshotCardScene: React.FC<{ brandHandle: string }> = ({ brandHandle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 175 } });
  const rules = [
    { num: '01', title: 'Gooseneck Stream', desc: 'Keep water smooth, steady & laminar', col: CREMA },
    { num: '02', title: '15–20 cm Height', desc: 'Stop before 30 cm (no droplets)', col: COPPER },
    { num: '03', title: 'Cut Dose by 10%', desc: 'Drop 20g → 18g, same rich cup', col: '#34D399' },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <PillBadge label="⏸ Pause To Screenshot" color={CREMA} solid />
      <AmberCard color={AMBER} padding={38} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 42, fontWeight: 950, textAlign: 'center', color: '#FFFBEB', marginBottom: 4 }}>
          High-Pour V60 Cheat Sheet
        </div>
        {rules.map((r, i) => {
          const p = spring({ frame: Math.max(0, frame - i * 6), fps, config: { damping: 13, stiffness: 185 } });
          return (
            <div
              key={r.num}
              style={{
                opacity: p,
                transform: `translateY(${(1 - p) * 20}px)`,
                padding: '22px 26px',
                borderRadius: 22,
                backgroundColor: 'rgba(12,7,4,0.9)',
                border: `2.5px solid ${r.col}`,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 950, color: '#0C0704', backgroundColor: r.col, borderRadius: 14, padding: '10px 14px', flexShrink: 0 }}>
                {r.num}
              </div>
              <div>
                <div style={{ fontSize: 32, fontWeight: 950, color: '#FFFBEB', lineHeight: 1.1 }}>{r.title}</div>
                <div style={{ fontSize: 25, fontWeight: 700, color: r.col, marginTop: 4 }}>{r.desc}</div>
              </div>
            </div>
          );
        })}
        <div style={{ fontFamily: MONO, fontSize: 19, fontWeight: 800, color: '#A8A29E', textAlign: 'center', marginTop: 4 }}>
          Source: Park, Young & Mathijssen · Physics of Fluids (2025)
        </div>
      </AmberCard>

      <div style={{ fontSize: 30, fontWeight: 900, color: CREMA }}>
        Save This & Follow {brandHandle}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* VARIANT 2: MOKA POT PHYSICS ("IT'S NOT STEAM")                             */
/* -------------------------------------------------------------------------- */
const MokaHookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame, fps, config: { damping: 11, stiffness: 205 } });
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <PillBadge label="Am. J. Phys. · Brew Myth Busted" color={AMBER} solid />
      <div
        style={{
          fontSize: 74,
          fontWeight: 950,
          textAlign: 'center',
          lineHeight: 1.04,
          letterSpacing: '-0.04em',
          transform: `scale(${0.86 + slam * 0.14})`,
        }}
      >
        Steam Doesn&apos;t Push
        <br />
        Your <span style={{ color: CREMA }}>Moka Pot</span>
      </div>

      <div style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Myth Card */}
        <AmberCard color="#FB7185" padding="26px 20px" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ fontFamily: MONO, fontSize: 19, fontWeight: 900, color: '#FDA4AF' }}>
            MYTH · 100°C BOIL
          </div>
          <svg width="240" height="240" viewBox="0 0 240 240">
            {/* Moka pot outline */}
            <polygon points="74,40 166,40 150,118 90,118" fill="rgba(255,255,255,0.04)" stroke="#94A3B8" strokeWidth="4" />
            <rect x="86" y="118" width="68" height="14" rx="4" fill="#475569" />
            <polygon points="84,132 156,132 174,214 66,214" fill="rgba(244,63,94,0.12)" stroke="#FB7185" strokeWidth="4" />
            {/* Violent red bubbles */}
            {[0, 1, 2, 3, 4].map((i) => (
              <circle
                key={i}
                cx={88 + i * 16}
                cy={198 - ((frame * 3 + i * 18) % 52)}
                r={5 + (i % 2) * 2.5}
                fill="#FDA4AF"
                opacity={0.7}
              />
            ))}
            {/* Red X mark */}
            <line x1="158" y1="54" x2="188" y2="84" stroke="#FB7185" strokeWidth="7" strokeLinecap="round" />
            <line x1="188" y1="54" x2="158" y2="84" stroke="#FB7185" strokeWidth="7" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 24, fontWeight: 900, color: '#FDA4AF', textAlign: 'center' }}>
            Violent Steam ✗
          </div>
        </AmberCard>

        {/* Reality Card */}
        <AmberCard color="#34D399" padding="26px 20px" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div style={{ fontFamily: MONO, fontSize: 19, fontWeight: 900, color: '#6EE7B7' }}>
            TRUTH · 70°C START
          </div>
          <svg width="240" height="240" viewBox="0 0 240 240">
            {/* Moka pot outline */}
            <polygon points="74,40 166,40 150,118 90,118" fill="rgba(245,158,11,0.1)" stroke="#FCD34D" strokeWidth="4" />
            {/* Coffee rising in top chamber */}
            <polygon points="86,88 154,88 148,118 92,118" fill="#92400E" />
            <rect x="86" y="118" width="68" height="14" rx="4" fill="#F59E0B" />
            <polygon points="84,132 156,132 174,214 66,214" fill="rgba(52,211,153,0.1)" stroke="#34D399" strokeWidth="4" />
            {/* Expanding trapped air cushion */}
            <rect x="84" y="135" width="72" height={34 + pulse * 6} rx="6" fill="rgba(252,211,77,0.34)" stroke="#FCD34D" strokeWidth="2" strokeDasharray="5 4" />
            {/* Water beneath air */}
            <polygon points={`78,${172 + pulse * 4} 162,${172 + pulse * 4} 170,210 70,210`} fill="#D97706" opacity="0.82" />
            {/* Center funnel tube */}
            <rect x="115" y="64" width="10" height="134" rx="4" fill="#FDE68A" />
          </svg>
          <div style={{ fontSize: 24, fontWeight: 900, color: '#6EE7B7', textAlign: 'center' }}>
            Trapped Air Expands ✓
          </div>
        </AmberCard>
      </div>

      <div style={{ fontSize: 29, fontWeight: 900, color: CREMA, textAlign: 'center' }}>
        Brewing starts way below boiling
      </div>
    </div>
  );
};

const MokaPressureScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 13, stiffness: 165 } });
  const bar = interpolate(frame, [12, 130], [1.0, 1.85], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const tempC = interpolate(frame, [12, 130], [28, 74], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const airExpandPx = interpolate(frame, [12, 130], [34, 88], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const coffeeLevel = interpolate(frame, [38, 130], [0, 84], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: enter }}>
      <PillBadge label="Inside The Boiler · Ideal Gas Law" color={COPPER} />
      <AmberCard color={AMBER} padding="34px 36px" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 33, fontWeight: 950, color: '#FFFBEB' }}>Trapped Air Pressure</span>
          <span style={{ fontFamily: MONO, fontSize: 35, fontWeight: 950, color: CREMA }}>
            {bar.toFixed(2)} bar
          </span>
        </div>

        {/* Cross-section diagram */}
        <div style={{ position: 'relative', width: '100%', height: 500, borderRadius: 24, backgroundColor: '#0A0503', border: '2px solid rgba(251,191,36,0.32)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <svg width="820" height="500" viewBox="0 0 820 500">
            <defs>
              <linearGradient id="mokaWater" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#92400E" />
              </linearGradient>
              <linearGradient id="mokaCoffee" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B45309" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>

            {/* Upper chamber */}
            <polygon points="292,50 528,50 492,232 328,232" fill="rgba(255,251,235,0.04)" stroke="#FCD34D" strokeWidth="5" />
            {/* Coffee rising in upper chamber */}
            {coffeeLevel > 2 && (
              <polygon
                points={`${328 - coffeeLevel * 0.14},${228 - coffeeLevel} ${492 + coffeeLevel * 0.14},${228 - coffeeLevel} 488,228 332,228`}
                fill="url(#mokaCoffee)"
              />
            )}

            {/* Gasket / Coffee basket */}
            <rect x="318" y="232" width="184" height="32" rx="6" fill="#44403C" stroke="#FB923C" strokeWidth="3.5" />

            {/* Lower Boiler */}
            <polygon points="310,264 510,264 548,452 272,452" fill="rgba(245,158,11,0.06)" stroke="#FCD34D" strokeWidth="5" />

            {/* Expanding Trapped Air + Vapor Pocket */}
            <rect
              x="312"
              y="268"
              width="196"
              height={airExpandPx}
              rx="8"
              fill="rgba(252,211,77,0.28)"
              stroke={CREMA}
              strokeWidth="3"
              strokeDasharray="8 6"
            />
            {/* Downward pressure arrows */}
            {[352, 468].map((ax) => (
              <path
                key={ax}
                d={`M ${ax} ${282} L ${ax} ${268 + airExpandPx - 8} M ${ax - 8} ${268 + airExpandPx - 18} L ${ax} ${268 + airExpandPx - 8} L ${ax + 8} ${268 + airExpandPx - 18}`}
                stroke={CREMA}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            ))}

            {/* Water being pushed down */}
            <polygon
              points={`${310 - (airExpandPx - 30) * 0.28},${268 + airExpandPx + 2} ${510 + (airExpandPx - 30) * 0.28},${268 + airExpandPx + 2} 542,446 278,446`}
              fill="url(#mokaWater)"
              opacity="0.88"
            />

            {/* Central Funnel Tube */}
            <rect x="396" y="128" width="28" height="304" rx="8" fill="#1C1917" stroke="#FCD34D" strokeWidth="3.5" />
            <rect
              x="402"
              y={interpolate(frame, [20, 120], [412, 136], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
              width="16"
              height={interpolate(frame, [20, 120], [16, 290], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
              rx="5"
              fill="#F59E0B"
            />

            {/* Basket label drawn cleanly on top with dark pill so nothing clips or overlaps */}
            <rect x="276" y="232" width="268" height="32" rx="16" fill="#1C140F" stroke="#FB923C" strokeWidth="2.5" />
            <text x="410" y="254" textAnchor="middle" fill="#FDE68A" fontFamily={MONO} fontSize="16" fontWeight="900">
              COFFEE BED · DARCY FLOW
            </text>

            {/* Left readout callout: Air pocket */}
            <line x1="168" y1="306" x2="310" y2="306" stroke={CREMA} strokeWidth="2.5" strokeDasharray="5 5" />
            <text x="28" y="302" fill={CREMA} fontFamily={MONO} fontSize="20" fontWeight="900">AIR + VAPOR</text>
            <text x="28" y="328" fill="#FDE68A" fontFamily={FONT} fontSize="21" fontWeight="800">Expands &amp; pushes</text>

            {/* Right readout callout: Start temp */}
            <line x1="530" y1="186" x2="646" y2="186" stroke="#34D399" strokeWidth="2.5" strokeDasharray="5 5" />
            <text x="652" y="182" fill="#6EE7B7" fontFamily={MONO} fontSize="24" fontWeight="950">{Math.round(tempC)}°C</text>
            <text x="652" y="208" fill="#A7F3D0" fontFamily={FONT} fontSize="20" fontWeight="800">Flow begins</text>
          </svg>
        </div>

        {/* Live Pressure Bar */}
        <div style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 900, marginBottom: 8 }}>
            <span style={{ color: '#FDE68A' }}>Operating Pressure Range</span>
            <span style={{ fontFamily: MONO, color: '#34D399' }}>1.5 – 2.0 BAR</span>
          </div>
          <div style={{ width: '100%', height: 22, borderRadius: 999, backgroundColor: 'rgba(251,191,36,0.16)', overflow: 'hidden' }}>
            <div style={{ width: `${interpolate(bar, [1.0, 2.0], [18, 94], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}%`, height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${COPPER}, ${AMBER}, #34D399)` }} />
          </div>
        </div>
      </AmberCard>
    </div>
  );
};

const MokaTempDangerScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const prog = interpolate(frame, [8, 120], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const markerX = interpolate(prog, [0, 1], [76, 738]);
  const markerY = interpolate(prog, [0, 0.55, 1], [326, 210, 68]);
  const currentTemp = Math.round(interpolate(prog, [0, 1], [68, 106]));
  const inDanger = currentTemp >= 98;

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: enter }}>
      <PillBadge label="Why Sputtering Turns It Bitter" color="#FB7185" solid />
      <AmberCard color={inDanger ? '#FB7185' : AMBER} padding={34} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: 34, fontWeight: 950, color: '#FFFBEB' }}>Brew Temperature Curve</span>
          <span style={{ fontFamily: MONO, fontSize: 36, fontWeight: 950, color: inDanger ? '#FB7185' : '#34D399' }}>
            {currentTemp}°C
          </span>
        </div>

        <div style={{ width: '100%', height: 420, borderRadius: 24, backgroundColor: '#0A0503', border: '2px solid rgba(251,191,36,0.28)', overflow: 'hidden', position: 'relative' }}>
          <svg width="820" height="420" viewBox="0 0 820 420">
            {/* Bitter Sputter Zone (Top) */}
            <rect x="0" y="0" width="820" height="122" fill="rgba(244,63,94,0.16)" />
            <line x1="0" y1="122" x2="820" y2="122" stroke="#FB7185" strokeWidth="2.5" strokeDasharray="8 6" />
            <text x="28" y="46" fill="#FDA4AF" fontFamily={MONO} fontSize="22" fontWeight="950">
              100°C+ · STEAM SPUTTER = BITTER ✗
            </text>

            {/* Sweet Spot Zone (Middle) */}
            <rect x="0" y="155" width="820" height="142" fill="rgba(52,211,153,0.13)" />
            <line x1="0" y1="155" x2="820" y2="155" stroke="#34D399" strokeWidth="2" opacity="0.65" />
            <line x1="0" y1="297" x2="820" y2="297" stroke="#34D399" strokeWidth="2" opacity="0.65" />
            <text x="28" y="200" fill="#6EE7B7" fontFamily={MONO} fontSize="21" fontWeight="900">
              80–94°C · SWEET EXTRACTION ✓
            </text>

            {/* Temp curve */}
            <path
              d="M 76 326 Q 280 286 460 205 T 738 68"
              fill="none"
              stroke="url(#tempCurve)"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="tempCurve" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#FCD34D" />
                <stop offset="55%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#FB7185" />
              </linearGradient>
            </defs>

            {/* Animated Dot */}
            <circle cx={markerX} cy={markerY} r="18" fill={inDanger ? '#FB7185' : '#34D399'} opacity="0.3" />
            <circle cx={markerX} cy={markerY} r="10" fill="#FFFBEB" stroke={inDanger ? '#FB7185' : '#34D399'} strokeWidth="4" />

            {/* Start / End labels */}
            <text x="58" y="378" fill="#FDE68A" fontFamily={MONO} fontSize="20" fontWeight="900">70°C Start</text>
            <text x="612" y="378" fill="#FDA4AF" fontFamily={MONO} fontSize="20" fontWeight="900">Sputter Phase</text>
          </svg>
        </div>

        <div style={{ fontSize: 27, fontWeight: 900, color: inDanger ? '#FDA4AF' : '#FDE68A', textAlign: 'center' }}>
          {inDanger ? 'Superheated steam blasts spent grounds!' : 'Best flavor extracts early & smooth'}
        </div>
      </AmberCard>
    </div>
  );
};

const MokaHotVsColdScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const barHot = interpolate(frame, [10, 88], [20, 92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const barCold = interpolate(frame, [10, 88], [15, 48], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter }}>
      <PillBadge label="The Sweeter Brew Upgrade" color="#34D399" solid />

      <AmberCard color="#34D399" padding={38} style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: MONO, fontSize: 108, fontWeight: 950, color: CREMA, lineHeight: 1 }}>
            70°C
          </div>
          <div style={{ fontSize: 29, fontWeight: 800, color: '#A7F3D0', marginTop: 8 }}>
            Preheat your boiler water first
          </div>
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 800, marginBottom: 10 }}>
              <span style={{ color: '#FDA4AF' }}>Cold 20°C Start · Slow Bake</span>
              <span style={{ fontFamily: MONO, color: '#FDA4AF' }}>Harsh / Bitter</span>
            </div>
            <div style={{ width: '100%', height: 30, borderRadius: 999, backgroundColor: 'rgba(244,63,94,0.14)', overflow: 'hidden' }}>
              <div style={{ width: `${barCold}%`, height: '100%', borderRadius: 999, backgroundColor: '#FB7185' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 900, marginBottom: 10 }}>
              <span style={{ color: '#6EE7B7' }}>70°C Water + Low Heat</span>
              <span style={{ fontFamily: MONO, color: '#34D399' }}>~88°C Sweet Spot ✓</span>
            </div>
            <div style={{ width: '100%', height: 30, borderRadius: 999, backgroundColor: 'rgba(52,211,153,0.14)', overflow: 'hidden' }}>
              <div style={{ width: `${barHot}%`, height: '100%', borderRadius: 999, background: 'linear-gradient(90deg, #F59E0B, #34D399)' }} />
            </div>
          </div>
        </div>

        <div style={{ fontFamily: MONO, fontSize: 21, fontWeight: 800, color: '#FDE68A', textAlign: 'center', padding: '14px 20px', borderRadius: 16, backgroundColor: 'rgba(245,158,11,0.12)', border: '1.5px solid rgba(245,158,11,0.5)' }}>
          Pull off burner the second the stream turns pale
        </div>
      </AmberCard>
    </div>
  );
};

const MokaScreenshotCardScene: React.FC<{ brandHandle: string }> = ({ brandHandle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 12, stiffness: 175 } });
  const rules = [
    { num: '01', title: 'Preheat to ~70°C', desc: 'Stops grounds baking on the burner', col: CREMA },
    { num: '02', title: 'Use Low Steady Heat', desc: 'Smooth air-driven flow, no scorching', col: COPPER },
    { num: '03', title: 'Pull Before Sputter', desc: 'Cool base as soon as stream turns pale', col: '#34D399' },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, opacity: enter, transform: `scale(${0.92 + enter * 0.08})` }}>
      <PillBadge label="⏸ Pause To Screenshot" color={CREMA} solid />
      <AmberCard color={AMBER} padding={38} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ fontSize: 42, fontWeight: 950, textAlign: 'center', color: '#FFFBEB', marginBottom: 4 }}>
          Sweet Moka Pot Cheat Sheet
        </div>
        {rules.map((r, i) => {
          const p = spring({ frame: Math.max(0, frame - i * 6), fps, config: { damping: 13, stiffness: 185 } });
          return (
            <div
              key={r.num}
              style={{
                opacity: p,
                transform: `translateY(${(1 - p) * 20}px)`,
                padding: '22px 26px',
                borderRadius: 22,
                backgroundColor: 'rgba(12,7,4,0.9)',
                border: `2.5px solid ${r.col}`,
                display: 'flex',
                alignItems: 'center',
                gap: 22,
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 30, fontWeight: 950, color: '#0C0704', backgroundColor: r.col, borderRadius: 14, padding: '10px 14px', flexShrink: 0 }}>
                {r.num}
              </div>
              <div>
                <div style={{ fontSize: 32, fontWeight: 950, color: '#FFFBEB', lineHeight: 1.1 }}>{r.title}</div>
                <div style={{ fontSize: 25, fontWeight: 700, color: r.col, marginTop: 4 }}>{r.desc}</div>
              </div>
            </div>
          );
        })}
        <div style={{ fontFamily: MONO, fontSize: 18, fontWeight: 800, color: '#A8A29E', textAlign: 'center', marginTop: 4 }}>
          Gianino (2007) Am. J. Phys. · Navarini et al. (2009) Appl. Therm. Eng.
        </div>
      </AmberCard>

      <div style={{ fontSize: 30, fontWeight: 900, color: CREMA }}>
        Save This & Follow {brandHandle}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MAIN COMPOSITION                                                           */
/* -------------------------------------------------------------------------- */
export const CoffeeShort: React.FC<CoffeeShortProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const totalSec = durationInFrames / fps;

  const defaultScenes = [
    { id: 'hook', startSec: 0, endSec: totalSec * 0.2 },
    { id: 'height', startSec: totalSec * 0.2, endSec: totalSec * 0.46 },
    { id: 'avalanche', startSec: totalSec * 0.46, endSec: totalSec * 0.62 },
    { id: 'dose', startSec: totalSec * 0.62, endSec: totalSec * 0.83 },
    { id: 'outro', startSec: totalSec * 0.83, endSec: totalSec },
  ];

  const scenes = props.scenes && props.scenes.length >= 4 ? props.scenes : defaultScenes;

  const brandHandle = props.brandHandle || '@BrewScienceLab2027';

  const renderScene = (id: string) => {
    if (props.variant === 'moka-pot-physics') {
      if (id === 'hook') return <MokaHookScene />;
      if (id === 'pressure') return <MokaPressureScene />;
      if (id === 'temp') return <MokaTempDangerScene />;
      if (id === 'fix') return <MokaHotVsColdScene />;
      return <MokaScreenshotCardScene brandHandle={brandHandle} />;
    }
    if (id === 'hook') return <HookScene />;
    if (id === 'height') return <HeightGaugeScene />;
    if (id === 'avalanche') return <AvalancheScene />;
    if (id === 'dose') return <DoseSavingsScene />;
    return <ScreenshotCardScene brandHandle={brandHandle} />;
  };

  return (
    <CoffeeCanvas
      brandHandle={brandHandle}
      headerPill={props.headerPill || 'COFFEE SCIENCE'}
    >
      {props.audioFile && <Audio src={staticFile(props.audioFile)} volume={1.0} />}
      {props.bgmFile && <Audio src={staticFile(props.bgmFile)} volume={0.26} />}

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

      {props.showCaptions !== false && <KaraokeCaptions captions={props.captions} />}
    </CoffeeCanvas>
  );
};
