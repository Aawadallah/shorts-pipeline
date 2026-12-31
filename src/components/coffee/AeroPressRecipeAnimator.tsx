import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { NEO_BORDER, NEO_MONO, NEO_SHADOW, NEO_SHADOW_SM } from '../neobrutalist/NeoCanvas';

interface AnimatorProps {
  totalFrames: number;
}

/**
 * Full story-synced Neo-Brutalist AeroPress brewing animator:
 *   Phase 0 (0.00–0.22): Pour #1 (0→60g @ 90°C) via Hario Drip Assist
 *   Phase 1 (0.22–0.44): Pour #2 (60→120g @ 90°C) + Bloom
 *   Phase 2 (0.44–0.62): Swirl (Drip Assist lifts, chamber rocks & sloshes)
 *   Phase 3 (0.62–0.82): Plunge (plunger enters & presses coffee into server)
 *   Phase 4 (0.82–1.00): Bypass (60g @ 70°C poured directly into server)
 */
export const AeroPressRecipeAnimator: React.FC<AnimatorProps> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, Math.max(0, frame / Math.max(1, totalFrames)));

  // Determine active step
  const phase = p < 0.22 ? 0 : p < 0.44 ? 1 : p < 0.62 ? 2 : p < 0.82 ? 3 : 4;

  const stepMeta = [
    { time: '0:00', badge: 'POUR #1 · 90°C', text: 'Pour 60g via Hario Drip Assist', color: '#38BDF8' },
    { time: '0:30', badge: 'POUR #2 · 90°C', text: 'Pour another 60g (120g total)', color: '#52A7B8' },
    { time: '1:30', badge: 'SWIRL · 15 SEC', text: 'Lift Drip Assist & swirl gently', color: '#F59E0B' },
    { time: '1:45', badge: 'PRESS · 10 SEC', text: 'Insert plunger & press gently', color: '#FACC15' },
    { time: '1:55', badge: 'BYPASS · 70°C', text: 'Add 60g bypass water & serve!', color: '#34D399' },
  ][phase];

  // Live brew timer mapped across phases
  let displaySec = 0;
  if (phase === 0) displaySec = interpolate(p, [0, 0.22], [0, 30]);
  else if (phase === 1) displaySec = interpolate(p, [0.22, 0.44], [30, 90]);
  else if (phase === 2) displaySec = interpolate(p, [0.44, 0.62], [90, 105]);
  else if (phase === 3) displaySec = interpolate(p, [0.62, 0.82], [105, 115]);
  else displaySec = 115;

  const mm = Math.floor(displaySec / 60);
  const ss = Math.floor(displaySec % 60)
    .toString()
    .padStart(2, '0');

  // Scale weight readout (g)
  let weightG = 0;
  if (phase === 0) weightG = interpolate(p, [0, 0.22], [0, 60]);
  else if (phase === 1) weightG = interpolate(p, [0.22, 0.44], [60, 120]);
  else if (phase === 2 || phase === 3) weightG = 120;
  else weightG = interpolate(p, [0.82, 0.96], [120, 180], { extrapolateRight: 'clamp' });

  // Animation drivers
  const chamberFill =
    phase === 0
      ? interpolate(p, [0, 0.22], [18, 52])
      : phase === 1
        ? interpolate(p, [0.22, 0.44], [52, 92])
        : phase === 2
          ? 92
          : phase === 3
            ? interpolate(p, [0.62, 0.82], [92, 22])
            : 22;

  const serverFill =
    phase < 3
      ? 0
      : phase === 3
        ? interpolate(p, [0.64, 0.82], [4, 52], { extrapolateLeft: 'clamp' })
        : interpolate(p, [0.82, 0.96], [52, 78], { extrapolateRight: 'clamp' });

  const swirlAngle = phase === 2 ? Math.sin((p - 0.44) * 52) * 7 : 0;
  const dripAssistLift =
    phase < 2
      ? 0
      : interpolate(p, [0.44, 0.50], [0, -160], { extrapolateRight: 'clamp' });
  const dripAssistOpacity = phase < 2 ? 1 : interpolate(p, [0.44, 0.49], [1, 0], { extrapolateRight: 'clamp' });

  const aeroPressLift = phase === 4 ? interpolate(p, [0.82, 0.88], [0, -210], { extrapolateRight: 'clamp' }) : 0;
  const aeroPressOpacity = phase === 4 ? interpolate(p, [0.82, 0.87], [1, 0], { extrapolateRight: 'clamp' }) : 1;

  const plungerProgress =
    phase < 3
      ? 0
      : phase === 3
        ? interpolate(p, [0.62, 0.82], [0, 1], { extrapolateRight: 'clamp' })
        : 1;
  const plungerY = interpolate(plungerProgress, [0, 1], [0, 74]);
  const plungerOpacity = phase >= 3 ? spring({ frame: Math.max(0, frame - Math.round(totalFrames * 0.62)), fps, config: { damping: 14 } }) : 0;

  const kettleX = phase < 2 ? Math.sin(frame * 0.22) * 16 : 0;
  const isPouringTop = phase === 0 || phase === 1;
  const isBypassPour = phase === 4 && p < 0.97;
  const isPressing = phase === 3 && p > 0.63;
  const steamRise = (frame * 1.6) % 36;
  const steamOpacity = interpolate(steamRise, [0, 18, 36], [0, 0.75, 0]);

  const cardPop = spring({
    frame: frame % Math.max(1, Math.round(totalFrames * 0.18)),
    fps,
    config: { damping: 14, stiffness: 190 },
  });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      {/* Top Status Row: Live Timer + Scale Weight */}
      <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            backgroundColor: '#111315',
            color: '#FACC15',
            border: NEO_BORDER,
            boxShadow: NEO_SHADOW_SM,
            borderRadius: 16,
            padding: '12px 24px',
            fontFamily: NEO_MONO,
            fontSize: 38,
            fontWeight: 900,
          }}
        >
          ⏱ {mm}:{ss}
        </div>

        <div
          style={{
            backgroundColor: stepMeta.color,
            color: '#0D0D0D',
            border: NEO_BORDER,
            boxShadow: NEO_SHADOW_SM,
            borderRadius: 999,
            padding: '10px 24px',
            fontSize: 24,
            fontWeight: 900,
          }}
        >
          {stepMeta.badge}
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            color: '#0D0D0D',
            border: NEO_BORDER,
            boxShadow: NEO_SHADOW_SM,
            borderRadius: 16,
            padding: '12px 22px',
            fontFamily: NEO_MONO,
            fontSize: 34,
            fontWeight: 900,
          }}
        >
          {weightG.toFixed(0)}g
        </div>
      </div>

      {/* Main Animated Stage */}
      <div
        style={{
          width: '100%',
          height: 610,
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 30,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Stage Floor / Scale Plate */}
        <svg width="680" height="580" viewBox="0 0 420 360" fill="none">
          {/* Digital Scale Base */}
          <rect x="70" y="316" width="280" height="24" rx="8" fill="#1E293B" stroke="#0D0D0D" strokeWidth="5" />
          <rect x="86" y="324" width="68" height="8" rx="4" fill="#34D399" />
          <rect x="276" y="324" width="52" height="8" rx="4" fill="#38BDF8" opacity="0.7" />

          {/* Glass Server (always resting on scale) */}
          <clipPath id="stage-server-clip">
            <path d="M142 222 L278 222 L294 304 C296 311 290 316 282 316 L138 316 C130 316 124 311 126 304 Z" />
          </clipPath>
          <path d="M146 226 L282 226 L298 308 C300 314 294 320 286 320 L142 320 C134 320 128 314 130 308 Z" fill="#0D0D0D" opacity="0.16" />
          <path d="M142 222 L278 222 L294 304 C296 311 290 316 282 316 L138 316 C130 316 124 311 126 304 Z" fill="#F8FAFC" stroke="#0D0D0D" strokeWidth="5" strokeLinejoin="round" />

          {/* Server Coffee Fill */}
          <g clipPath="url(#stage-server-clip)">
            {serverFill > 0 ? (
              <>
                <rect
                  x="120"
                  y={316 - serverFill}
                  width="180"
                  height={serverFill + 10}
                  fill={phase === 4 ? '#92400E' : '#451A03'}
                />
                <ellipse
                  cx="210"
                  cy={316 - serverFill}
                  rx="76"
                  ry="7"
                  fill={phase === 4 ? '#B45309' : '#78350F'}
                />
              </>
            ) : null}
          </g>
          {/* Server Handle */}
          <path d="M284 240 C322 240, 322 292, 290 296" stroke="#0D0D0D" strokeWidth="7" strokeLinecap="round" />

          {/* Bypass Water Kettle & Stream (Phase 4) */}
          {isBypassPour ? (
            <g>
              <path
                d="M368 122 C330 112, 290 120, 224 148"
                stroke="#0D0D0D"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M368 122 C330 112, 290 120, 224 148"
                stroke="#38BDF8"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d={`M222 152 Q${218 + Math.sin(frame * 0.4) * 4} 210 214 ${314 - serverFill}`}
                stroke="#38BDF8"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0.88"
              />
              <text x="275" y="106" fill="#0284C7" fontSize="20" fontWeight="900" fontFamily={NEO_MONO}>
                70°C
              </text>
            </g>
          ) : null}

          {/* Sparkles when Done (Phase 4 end) */}
          {phase === 4 && p > 0.90 ? (
            <g fill="#FACC15" stroke="#0D0D0D" strokeWidth="2">
              <circle cx="150" cy="195" r="7" />
              <circle cx="272" cy="182" r="9" />
              <circle cx="210" cy="160" r="6" />
            </g>
          ) : null}

          {/* AeroPress + Drip Assist Group (rotates during Swirl, lifts during Bypass) */}
          <g
            transform={`translate(0, ${aeroPressLift}) rotate(${swirlAngle} 210 180)`}
            opacity={aeroPressOpacity}
          >
            {/* Pressurized Coffee Stream into Server during Plunge */}
            {isPressing ? (
              <g>
                <line x1="202" y1="220" x2="202" y2={314 - serverFill} stroke="#451A03" strokeWidth="6" />
                <line x1="218" y1="220" x2="218" y2={314 - serverFill} stroke="#451A03" strokeWidth="5" />
              </g>
            ) : null}

            {/* Flow Control Cap */}
            <rect x="150" y="206" width="120" height="18" rx="6" fill="#162C4E" stroke="#0D0D0D" strokeWidth="5" />
            {/* Flange */}
            <rect x="138" y="196" width="144" height="11" rx="4" fill="#1E293B" stroke="#0D0D0D" strokeWidth="4" />

            {/* Main Chamber */}
            <rect x="156" y="86" width="108" height="110" rx="8" fill="#E2E8F0" stroke="#0D0D0D" strokeWidth="5" />

            {/* Rising/Compressing Coffee Bed */}
            <rect
              x="160"
              y={192 - chamberFill}
              width="100"
              height={chamberFill}
              rx="4"
              fill="#78350F"
            />
            {/* Liquid Top Surface Wave */}
            <ellipse
              cx="210"
              cy={192 - chamberFill}
              rx="48"
              ry={phase === 2 ? 7 : 5}
              fill="#B45309"
            />
            {/* Ground Coffee Puck Base */}
            <rect x="160" y="178" width="100" height="14" fill="#451A03" />

            {/* Chamber Numbers */}
            <text x="168" y="114" fill="#0D0D0D" fontSize="15" fontWeight="900">4</text>
            <text x="168" y="138" fill="#0D0D0D" fontSize="15" fontWeight="900">3</text>
            <text x="168" y="162" fill="#0D0D0D" fontSize="15" fontWeight="900">2</text>

            {/* Swirl Arrows (Phase 2) */}
            {phase === 2 ? (
              <g stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" fill="none">
                <path d="M114 140 C106 116, 122 96, 140 94" />
                <path d="M306 140 C314 164, 298 184, 280 186" />
              </g>
            ) : null}

            {/* Moving Plunger (Phase 3) */}
            {plungerOpacity > 0 ? (
              <g transform={`translate(0, ${plungerY})`} opacity={plungerOpacity}>
                <rect x="162" y="96" width="96" height="16" rx="4" fill="#0D0D0D" />
                <rect x="172" y="20" width="76" height="76" rx="4" fill="#94A3B8" stroke="#0D0D0D" strokeWidth="5" />
                <rect x="148" y="8" width="124" height="20" rx="10" fill="#52A7B8" stroke="#0D0D0D" strokeWidth="5" />
              </g>
            ) : null}

            {/* Hario Drip Assist + Pouring Kettle (Phases 0 & 1) */}
            <g transform={`translate(0, ${dripAssistLift})`} opacity={dripAssistOpacity}>
              <path d="M142 74 L278 74 L268 92 L152 92 Z" fill="#FFFFFF" stroke="#0D0D0D" strokeWidth="5" strokeLinejoin="round" />
              <line x1="176" y1="84" x2="244" y2="84" stroke="#38BDF8" strokeWidth="4" strokeDasharray="6 6" />
              <text x="292" y="88" fill="#162C4E" fontSize="14" fontWeight="900">DRIP ASSIST</text>

              {isPouringTop ? (
                <g>
                  {/* Kettle Spout moving gently side to side */}
                  <g transform={`translate(${kettleX}, 0)`}>
                    <path
                      d="M320 18 C286 14, 246 18, 212 36"
                      stroke="#0D0D0D"
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                    <path
                      d="M320 18 C286 14, 246 18, 212 36"
                      stroke="#52A7B8"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    {/* Pouring Stream into Drip Assist */}
                    <line x1="210" y1="40" x2="210" y2="74" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
                  </g>
                  {/* Shower Droplets through Drip Assist */}
                  {[182, 200, 218, 236].map((x, idx) => (
                    <circle
                      key={x}
                      cx={x}
                      cy={94 + ((frame * 5 + idx * 14) % Math.max(18, 92 - chamberFill))}
                      r="4"
                      fill="#38BDF8"
                    />
                  ))}
                  {/* Rising Steam */}
                  <g opacity={steamOpacity} stroke="#64748B" strokeWidth="3" strokeLinecap="round">
                    <path d={`M176 ${68 - steamRise} C170 ${56 - steamRise}, 182 ${46 - steamRise}, 176 ${36 - steamRise}`} />
                    <path d={`M246 ${66 - steamRise} C240 ${54 - steamRise}, 252 ${44 - steamRise}, 246 ${34 - steamRise}`} />
                  </g>
                </g>
              ) : null}
            </g>
          </g>
        </svg>
      </div>

      {/* Active Step Instruction Pill */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 20,
          padding: '18px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          transform: `scale(${0.95 + cardPop * 0.05})`,
        }}
      >
        <div
          style={{
            minWidth: 96,
            backgroundColor: '#162C4E',
            color: '#FFFFFF',
            border: '2.5px solid #0D0D0D',
            borderRadius: 12,
            padding: '10px 14px',
            fontFamily: NEO_MONO,
            fontSize: 28,
            fontWeight: 900,
            textAlign: 'center',
          }}
        >
          {stepMeta.time}
        </div>
        <div style={{ fontSize: 30, fontWeight: 900, color: '#0D0D0D' }}>
          {stepMeta.text}
        </div>
      </div>

      {/* Step Dots Progress Strip */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            style={{
              width: idx === phase ? 56 : 18,
              height: 16,
              borderRadius: 999,
              backgroundColor: idx <= phase ? '#52A7B8' : '#E2E8F0',
              border: '2.5px solid #0D0D0D',
            }}
          />
        ))}
      </div>
    </div>
  );
};
