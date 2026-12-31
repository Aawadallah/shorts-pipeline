import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Captions } from '../components/Captions';
import { AeroPressRecipeAnimator } from '../components/coffee/AeroPressRecipeAnimator';
import { AeroPressSvg } from '../components/coffee/CoffeeSvgs';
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

const RecipeHook: React.FC<{ hookBadge: string }> = ({ hookBadge }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 190 } });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div
        style={{
          backgroundColor: '#FACC15',
          color: '#0D0D0D',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '10px 28px',
          fontSize: 28,
          fontWeight: 900,
        }}
      >
        🏆 2026 WORLD CHAMPION
      </div>

      <div
        style={{
          backgroundColor: '#52A7B8',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 22,
          padding: '18px 34px',
          fontSize: 42,
          fontWeight: 900,
          textAlign: 'center',
          transform: `scale(${0.86 + pop * 0.14}) rotate(-2deg)`,
        }}
      >
        {hookBadge}
      </div>

      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 28,
          padding: '26px 40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <AeroPressSvg size={250} />
        <div style={{ fontSize: 34, fontWeight: 900, color: '#0D0D0D' }}>
          Derlin Roa · Colombia 🇨🇴
        </div>
        <div style={{ fontSize: 25, fontWeight: 700, color: '#52A7B8' }}>
          Washed Gesha · Finca Pocitos, Mexico
        </div>
      </div>
    </div>
  );
};

const SetupSpecs: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const specs = [
    { label: 'DOSE & POSITION', value: '19g · Upright', bg: '#FFFFFF' },
    { label: 'GRIND', value: 'C40 · 35 clicks', bg: '#B5E2F5' },
    { label: 'BREW WATER', value: '90°C · 56 ppm', bg: '#B5E2F5' },
    { label: 'FILTER & CAP', value: 'Flow Control + Sibarist', bg: '#FFFFFF' },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <div
        style={{
          backgroundColor: '#FFFFFF',
          color: '#0D0D0D',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 34px',
          fontSize: 32,
          fontWeight: 900,
        }}
      >
        ⚙️ Winning Setup
      </div>

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 18,
        }}
      >
        {specs.map((s, i) => {
          const si = spring({ frame: Math.max(0, frame - i * 6), fps, config: { damping: 14, stiffness: 180 } });
          return (
            <div
              key={i}
              style={{
                opacity: si,
                transform: `scale(${0.86 + si * 0.14})`,
                backgroundColor: s.bg,
                border: NEO_BORDER,
                boxShadow: NEO_SHADOW,
                borderRadius: 22,
                padding: '28px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                textAlign: 'center',
              }}
            >
              <span style={{ fontSize: 21, fontWeight: 800, color: '#162C4E' }}>{s.label}</span>
              <span style={{ fontSize: 30, fontWeight: 900, color: '#0D0D0D' }}>{s.value}</span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          backgroundColor: '#162C4E',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 18,
          padding: '16px 28px',
          fontSize: 26,
          fontWeight: 800,
          textAlign: 'center',
        }}
      >
        + Hario Drip Assist · Bypass Water at 70°C
      </div>
    </div>
  );
};

const TimedSteps: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const steps = [
    { time: '0:00', text: 'Pour 60g water (90°C) · Drip Assist (15s)' },
    { time: '0:30', text: 'Pour another 60g water (90°C)' },
    { time: '1:30', text: 'Gently swirl the AeroPress' },
    { time: '1:45', text: 'Insert plunger & press gently (10s)' },
    { time: '1:55', text: 'Add 60g bypass (70°C) & serve!' },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <div
        style={{
          backgroundColor: '#162C4E',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 34px',
          fontSize: 32,
          fontWeight: 900,
        }}
      >
        ⏱ The Exact 1:55 Method
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {steps.map((st, i) => {
          const ri = spring({
            frame: Math.max(0, frame - i * 14),
            fps,
            config: { damping: 14, stiffness: 180 },
          });
          const isLast = i === steps.length - 1;
          return (
            <div
              key={i}
              style={{
                opacity: ri,
                transform: `translateX(${(1 - ri) * -28}px)`,
                backgroundColor: isLast ? '#FACC15' : '#FFFFFF',
                border: NEO_BORDER,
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
                  minWidth: 92,
                  backgroundColor: isLast ? '#0D0D0D' : '#52A7B8',
                  color: '#FFFFFF',
                  border: '2.5px solid #0D0D0D',
                  borderRadius: 12,
                  padding: '8px 12px',
                  fontFamily: NEO_MONO,
                  fontSize: 26,
                  fontWeight: 900,
                  textAlign: 'center',
                }}
              >
                {st.time}
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#0D0D0D', lineHeight: 1.25 }}>
                {st.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CheatSheetCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <div
        style={{
          backgroundColor: '#52A7B8',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '10px 30px',
          fontSize: 30,
          fontWeight: 900,
        }}
      >
        ⏸ PAUSE TO SAVE THIS RECIPE
      </div>

      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 24,
          padding: '30px 32px',
          transform: `scale(${0.92 + pop * 0.08}) rotate(-1deg)`,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ fontSize: 36, fontWeight: 900, color: '#0D0D0D', borderBottom: '3px solid #0D0D0D', paddingBottom: 12 }}>
          WAC 2026 · Derlin Roa 🇨🇴
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#162C4E' }}>
          • 19g Gesha · Upright · C40 35 clicks
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#162C4E' }}>
          • 60g @ 0:00 + 60g @ 0:30 (90°C)
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#162C4E' }}>
          • Swirl @ 1:30 · Press @ 1:45 (10s)
        </div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#0D0D0D', backgroundColor: '#FDE68A', border: '2px solid #0D0D0D', borderRadius: 12, padding: '12px 16px' }}>
          + 60g bypass water at 70°C = Sweet & clean!
        </div>
      </div>
    </div>
  );
};

export const AeroPressRecipeShort: React.FC<PromptHackProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const isRtl = props.lang === 'ar';
  const brandHandle = props.brandHandle || '@Aawadallah';
  const brandBadge = props.brandBadge || 'A';

  const s1End = Math.round(durationInFrames * 0.14);
  const s2End = Math.round(durationInFrames * 0.28);
  const s3End = Math.round(durationInFrames * 0.80);
  const s4End = Math.round(durationInFrames * 0.91);

  return (
    <AbsoluteFill style={{ backgroundColor: '#F4EFE6' }}>
      <Sequence from={0} durationInFrames={s1End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <RecipeHook hookBadge={props.hookBadge} />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s1End} durationInFrames={s2End - s1End}>
        <NeoCanvas theme="teal" isRtl={isRtl}>
          <SetupSpecs />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s2End} durationInFrames={s3End - s2End}>
        <NeoCanvas theme="sky" isRtl={isRtl}>
          <AeroPressRecipeAnimator totalFrames={s3End - s2End} />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s3End} durationInFrames={s4End - s3End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <CheatSheetCard />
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
