import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Captions } from '../components/Captions';
import {
  NEO_BORDER,
  NEO_MONO,
  NEO_SHADOW,
  NEO_SHADOW_SM,
  NeoCanvas,
  NeoTopHeader,
} from '../components/neobrutalist/NeoCanvas';
import { NeoOutro } from '../components/neobrutalist/NeoOutro';
import type { PromptHackProps } from '../types';

const CLAUDE_CORAL = '#D97757';
const INK = '#141413';

/** Animated Claude starburst mark */
const ClaudeStarburst: React.FC<{ size?: number; color?: string }> = ({
  size = 96,
  color = CLAUDE_CORAL,
}) => {
  const frame = useCurrentFrame();
  const rot = frame * 0.55;
  const pulse = 1 + Math.sin(frame * 0.09) * 0.05;
  const rays = [0, 30, 60, 90, 120, 150];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ transform: `rotate(${rot}deg) scale(${pulse})` }}
    >
      {rays.map((deg) => (
        <rect
          key={deg}
          x="45"
          y="8"
          width="10"
          height="84"
          rx="5"
          fill={color}
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="16" fill={color} />
    </svg>
  );
};

/** 3D Tactile Pressing Keycap */
const KeyCap: React.FC<{ label: string; pressFrame: number; accent?: string }> = ({
  label,
  pressFrame,
  accent = '#FFFFFF',
}) => {
  const frame = useCurrentFrame();
  const isPressed = frame >= pressFrame && frame <= pressFrame + 16;
  const offset = isPressed ? 5 : 0;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px 28px',
        borderRadius: 16,
        backgroundColor: isPressed ? '#FACC15' : accent,
        color: INK,
        border: '3.5px solid #0D0D0D',
        boxShadow: isPressed ? '1px 1px 0px #0D0D0D' : '5px 6px 0px #0D0D0D',
        transform: `translate(${offset}px, ${offset}px)`,
        fontFamily: NEO_MONO,
        fontSize: 32,
        fontWeight: 900,
        minWidth: 110,
      }}
    >
      {label}
    </div>
  );
};

/** Scene 1: Kinetic Hook with Claude Starburst + Floating Tip Chips */
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame, fps, config: { damping: 12, stiffness: 190 } });
  const chips = [
    { text: 'Shift + Tab', bg: '#FACC15', x: -165, y: -15, r: -7 },
    { text: '/effort', bg: '#B5E2F5', x: 170, y: -25, r: 6 },
    { text: '/compact', bg: '#6EE7B7', x: -145, y: 120, r: 5 },
    { text: '--resume', bg: '#FFFFFF', x: 155, y: 115, r: -5 },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div
        style={{
          backgroundColor: CLAUDE_CORAL,
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 20,
          padding: '14px 34px',
          fontSize: 34,
          fontWeight: 900,
          transform: 'rotate(-2deg)',
        }}
      >
        LATEST CLAUDE CODE TIPS
      </div>

      {/* Main Focal Card */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: '4px solid #0D0D0D',
          boxShadow: '9px 9px 0px #0D0D0D',
          borderRadius: 32,
          padding: '48px 34px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
          position: 'relative',
          transform: `scale(${0.86 + cardIn * 0.14})`,
        }}
      >
        <div
          style={{
            width: 150,
            height: 150,
            borderRadius: 38,
            backgroundColor: '#F6EFE7',
            border: '3.5px solid #0D0D0D',
            boxShadow: NEO_SHADOW_SM,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ClaudeStarburst size={112} />
        </div>

        <div
          style={{
            fontSize: 56,
            fontWeight: 900,
            color: INK,
            textAlign: 'center',
            lineHeight: 1.08,
            letterSpacing: '-0.03em',
          }}
        >
          5 Pro Habits
          <br />
          <span style={{ color: CLAUDE_CORAL }}>Save Tokens & Time</span>
        </div>

        {/* Floating Shortcut Chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14, marginTop: 8 }}>
          {chips.map((c, idx) => {
            const ci = spring({
              frame: Math.max(0, frame - 8 - idx * 5),
              fps,
              config: { damping: 11, stiffness: 200 },
            });
            return (
              <div
                key={c.text}
                style={{
                  opacity: ci,
                  transform: `scale(${0.7 + ci * 0.3}) rotate(${c.r}deg)`,
                  backgroundColor: c.bg,
                  color: INK,
                  border: '3px solid #0D0D0D',
                  boxShadow: NEO_SHADOW_SM,
                  borderRadius: 14,
                  padding: '10px 20px',
                  fontFamily: NEO_MONO,
                  fontSize: 26,
                  fontWeight: 900,
                }}
              >
                {c.text}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Scene 2: Animated Keyboard Shortcuts (Plan Mode + Dynamic Effort) */
const ShortcutsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const card1 = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });
  const card2 = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 14, stiffness: 180 } });

  const effortLevel = interpolate(frame, [45, 90, 140], [20, 92, 55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const effortLabel = effortLevel > 75 ? 'MAX · Deep Debug' : effortLevel > 40 ? 'MED · Refactor' : 'LOW · Quick Tweak';

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div
        style={{
          backgroundColor: '#FFFFFF',
          color: INK,
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 34px',
          fontSize: 30,
          fontWeight: 900,
        }}
      >
        ⌨️ Tips 1 & 2 · Control Claude
      </div>

      {/* Card 1: Shift + Tab Plan Mode */}
      <div
        style={{
          width: '100%',
          opacity: card1,
          transform: `translateY(${(1 - card1) * 28}px)`,
          backgroundColor: '#FFFFFF',
          border: '3.5px solid #0D0D0D',
          boxShadow: '7px 7px 0px #0D0D0D',
          borderRadius: 26,
          padding: '30px 30px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <KeyCap label="Shift" pressFrame={18} />
          <span style={{ fontSize: 34, fontWeight: 900, color: INK }}>+</span>
          <KeyCap label="Tab" pressFrame={18} accent="#B5E2F5" />
        </div>
        <div style={{ fontSize: 36, fontWeight: 900, color: INK }}>Plan Mode First</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: '#475569', textAlign: 'center' }}>
          Maps dependencies & shows a clear plan before editing a single file
        </div>
      </div>

      {/* Card 2: Dynamic /effort Slider */}
      <div
        style={{
          width: '100%',
          opacity: card2,
          transform: `translateY(${(1 - card2) * 28}px)`,
          backgroundColor: '#111315',
          border: '3.5px solid #0D0D0D',
          boxShadow: '7px 7px 0px #0D0D0D',
          borderRadius: 26,
          padding: '30px 30px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: NEO_MONO, fontSize: 30, fontWeight: 900, color: '#FACC15' }}>
            /effort
          </span>
          <span
            style={{
              backgroundColor: CLAUDE_CORAL,
              color: '#FFFFFF',
              padding: '6px 16px',
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 900,
            }}
          >
            Shift + ↑ / ↓
          </span>
        </div>

        {/* Live Animated Effort Meter */}
        <div
          style={{
            width: '100%',
            height: 34,
            backgroundColor: '#27272A',
            borderRadius: 999,
            border: '2.5px solid #FFFFFF',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${effortLevel}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #34D399 0%, #FACC15 55%, #D97757 100%)',
              borderRadius: 999,
            }}
          />
        </div>

        <div style={{ fontFamily: NEO_MONO, fontSize: 25, fontWeight: 800, color: '#E2E8F0', textAlign: 'center' }}>
          {effortLabel}
        </div>
      </div>
    </div>
  );
};

/** Scene 3: Animated Context Meter Compressing (94% -> 18%) + /rename & --resume */
const ContextMeterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const compressPct = interpolate(frame, [28, 78], [94, 18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const isClean = compressPct < 35;
  const termIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 180 } });

  const cmdText = 'claude --resume oauth-migration';
  const typedLen = Math.max(0, Math.min(cmdText.length, Math.floor((frame - 70) * 1.1)));

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div
        style={{
          backgroundColor: '#162C4E',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 34px',
          fontSize: 30,
          fontWeight: 900,
        }}
      >
        🧹 Tips 3 & 4 · Keep Context Lean
      </div>

      {/* Live Compressing Context Bar Card */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: '3.5px solid #0D0D0D',
          boxShadow: '7px 7px 0px #0D0D0D',
          borderRadius: 26,
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 30, fontWeight: 900, color: INK }}>Context Window</span>
          <span
            style={{
              fontFamily: NEO_MONO,
              fontSize: 30,
              fontWeight: 900,
              color: isClean ? '#059669' : '#DC2626',
            }}
          >
            {compressPct.toFixed(0)}% {isClean ? 'CLEAN' : 'BLOATED'}
          </span>
        </div>

        <div
          style={{
            width: '100%',
            height: 44,
            backgroundColor: '#E2E8F0',
            borderRadius: 16,
            border: '3px solid #0D0D0D',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${compressPct}%`,
              height: '100%',
              backgroundColor: isClean ? '#10B981' : '#EF4444',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: NEO_MONO, fontSize: 23, fontWeight: 900, backgroundColor: '#FDE68A', border: '2.5px solid #0D0D0D', borderRadius: 12, padding: '8px 16px' }}>
            /compact
          </span>
          <span style={{ fontFamily: NEO_MONO, fontSize: 23, fontWeight: 900, backgroundColor: '#B5E2F5', border: '2.5px solid #0D0D0D', borderRadius: 12, padding: '8px 16px' }}>
            /clear
          </span>
          <span style={{ fontFamily: NEO_MONO, fontSize: 23, fontWeight: 900, backgroundColor: '#A7F3D0', border: '2.5px solid #0D0D0D', borderRadius: 12, padding: '8px 16px' }}>
            CLAUDE.md {'<'} 200L
          </span>
        </div>
      </div>

      {/* Terminal Card: /rename & --resume */}
      <div
        style={{
          width: '100%',
          opacity: termIn,
          transform: `scale(${0.92 + termIn * 0.08})`,
          backgroundColor: '#111315',
          border: '3.5px solid #0D0D0D',
          boxShadow: '7px 7px 0px #0D0D0D',
          borderRadius: 24,
          overflow: 'hidden',
        }}
      >
        <div style={{ backgroundColor: '#23262A', padding: '14px 20px', display: 'flex', gap: 10 }}>
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#EF4444' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#F59E0B' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#10B981' }} />
        </div>
        <div style={{ padding: '24px 26px', fontFamily: NEO_MONO, fontSize: 25, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ color: '#94A3B8' }}># Name sessions like git branches</div>
          <div style={{ color: '#FACC15', fontWeight: 800 }}>&gt; /rename oauth-migration</div>
          <div style={{ color: '#34D399', fontWeight: 800 }}>✓ Session saved</div>
          <div style={{ color: '#FFFFFF', fontWeight: 800 }}>
            <span style={{ color: '#52A7B8' }}>$ </span>
            {cmdText.slice(0, typedLen)}
            <span style={{ opacity: frame % 12 < 6 ? 1 : 0, color: '#8ED2EC' }}>▌</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Scene 4: Tip 5 Verification Card + Quick Checklist Summary */
const VerifyChecklistScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    { badge: '1', text: 'Shift + Tab → Plan Mode before edits', bg: '#FFFFFF' },
    { badge: '2', text: '/effort → Tune thinking depth live', bg: '#B5E2F5' },
    { badge: '3', text: '/rename + --resume → Zero re-explaining', bg: '#FFFFFF' },
    { badge: '4', text: '/compact & CLAUDE.md < 200 lines', bg: '#FDE68A' },
    { badge: '5', text: 'Always pass a test command to verify', bg: '#A7F3D0' },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div
        style={{
          backgroundColor: CLAUDE_CORAL,
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 32px',
          fontSize: 30,
          fontWeight: 900,
        }}
      >
        ⏸ PAUSE TO SAVE ALL 5 TIPS
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items.map((item, i) => {
          const ii = spring({
            frame: Math.max(0, frame - i * 6),
            fps,
            config: { damping: 14, stiffness: 190 },
          });
          return (
            <div
              key={item.badge}
              style={{
                opacity: ii,
                transform: `translateX(${(1 - ii) * -32}px)`,
                backgroundColor: item.bg,
                border: '3px solid #0D0D0D',
                boxShadow: NEO_SHADOW_SM,
                borderRadius: 18,
                padding: '18px 22px',
                display: 'flex',
                alignItems: 'center',
                gap: 18,
              }}
            >
              <div
                style={{
                  minWidth: 46,
                  height: 46,
                  borderRadius: 12,
                  backgroundColor: INK,
                  color: '#FFFFFF',
                  fontFamily: NEO_MONO,
                  fontSize: 26,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {item.badge}
              </div>
              <span style={{ fontSize: 28, fontWeight: 900, color: INK }}>{item.text}</span>
            </div>
          );
        })}
      </div>

      {/* Live Verification Pill */}
      <div
        style={{
          backgroundColor: '#111315',
          color: '#34D399',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 16,
          padding: '14px 28px',
          fontFamily: NEO_MONO,
          fontSize: 26,
          fontWeight: 900,
        }}
      >
        ✓ npm test auth.spec.ts — 14/14 passed
      </div>
    </div>
  );
};

export const ClaudeTipsShort: React.FC<PromptHackProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const isRtl = props.lang === 'ar';
  const brandHandle = props.brandHandle || '@Aawadallah';
  const brandBadge = props.brandBadge || 'A';

  const s1End = Math.round(durationInFrames * 0.17);
  const s2End = Math.round(durationInFrames * 0.45);
  const s3End = Math.round(durationInFrames * 0.72);
  const s4End = Math.round(durationInFrames * 0.90);

  return (
    <AbsoluteFill style={{ backgroundColor: '#F4EFE6' }}>
      <Sequence from={0} durationInFrames={s1End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <HookScene />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s1End} durationInFrames={s2End - s1End}>
        <NeoCanvas theme="teal" isRtl={isRtl}>
          <ShortcutsScene />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s2End} durationInFrames={s3End - s2End}>
        <NeoCanvas theme="sky" isRtl={isRtl}>
          <ContextMeterScene />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s3End} durationInFrames={s4End - s3End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <VerifyChecklistScene />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s4End} durationInFrames={durationInFrames - s4End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <NeoOutro brandHandle={brandHandle} brandBadge={brandBadge} isRtl={isRtl} />
        </NeoCanvas>
      </Sequence>

      <NeoTopHeader brandHandle={brandHandle} brandBadge={brandBadge} />

      {props.showCaptions !== false ? <Captions captions={props.captions} isRtl={isRtl} /> : null}

      {props.audioFile ? <Audio src={staticFile(props.audioFile)} volume={1.0} /> : null}
      {props.bgmFile ? <Audio src={staticFile(props.bgmFile)} volume={0.06} /> : null}
    </AbsoluteFill>
  );
};
