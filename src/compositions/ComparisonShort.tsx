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
import { AeroPressSvg, V60Svg } from '../components/coffee/CoffeeSvgs';
import {
  NEO_BORDER,
  NEO_SHADOW,
  NEO_SHADOW_SM,
  NeoCanvas,
  NeoTopHeader,
} from '../components/neobrutalist/NeoCanvas';
import { NeoOutro } from '../components/neobrutalist/NeoOutro';
import type { PromptHackProps } from '../types';

const HookSideBySide: React.FC<{ hookBadge: string }> = ({ hookBadge }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const leftIn = spring({ frame, fps, config: { damping: 13, stiffness: 180 } });
  const rightIn = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 13, stiffness: 180 } });
  const vsPop = spring({ frame: Math.max(0, frame - 12), fps, config: { damping: 10, stiffness: 220 } });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div
        style={{
          backgroundColor: '#52A7B8',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 22,
          padding: '18px 36px',
          fontSize: 44,
          fontWeight: 900,
          textAlign: 'center',
          transform: 'rotate(-2deg)',
        }}
      >
        {hookBadge}
      </div>

      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 18,
          position: 'relative',
        }}
      >
        {/* V60 Card */}
        <div
          style={{
            flex: 1,
            backgroundColor: '#FFFFFF',
            border: NEO_BORDER,
            boxShadow: NEO_SHADOW,
            borderRadius: 24,
            padding: '28px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            transform: `scale(${0.86 + leftIn * 0.14}) rotate(-1.5deg)`,
          }}
        >
          <V60Svg size={210} />
          <span style={{ fontSize: 38, fontWeight: 900, color: '#0D0D0D' }}>V60</span>
        </div>

        {/* VS Badge */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) scale(${vsPop}) rotate(-6deg)`,
            zIndex: 10,
            backgroundColor: '#FACC15',
            color: '#0D0D0D',
            border: '4px solid #0D0D0D',
            boxShadow: NEO_SHADOW_SM,
            borderRadius: '50%',
            width: 96,
            height: 96,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
            fontWeight: 900,
          }}
        >
          VS
        </div>

        {/* AeroPress Card */}
        <div
          style={{
            flex: 1,
            backgroundColor: '#B5E2F5',
            border: NEO_BORDER,
            boxShadow: NEO_SHADOW,
            borderRadius: 24,
            padding: '28px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
            transform: `scale(${0.86 + rightIn * 0.14}) rotate(1.5deg)`,
          }}
        >
          <AeroPressSvg size={210} />
          <span style={{ fontSize: 34, fontWeight: 900, color: '#0D0D0D' }}>AeroPress</span>
        </div>
      </div>
    </div>
  );
};

const BrewerSpotlight: React.FC<{
  title: string;
  tag: string;
  bullets: string[];
  accentBg: string;
  children: React.ReactNode;
}> = ({ title, tag, bullets, accentBg, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <div
        style={{
          backgroundColor: '#162C4E',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 32px',
          fontSize: 30,
          fontWeight: 900,
        }}
      >
        {tag}
      </div>

      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 28,
          padding: '30px 32px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
          transform: `scale(${0.9 + cardIn * 0.1})`,
        }}
      >
        {children}

        <div style={{ fontSize: 48, fontWeight: 900, color: '#0D0D0D' }}>{title}</div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {bullets.map((b, i) => {
            const bi = spring({ frame: Math.max(0, frame - 8 - i * 8), fps, config: { damping: 14, stiffness: 180 } });
            return (
              <div
                key={i}
                style={{
                  opacity: bi,
                  transform: `translateY(${(1 - bi) * 16}px)`,
                  backgroundColor: accentBg,
                  border: '2.5px solid #0D0D0D',
                  borderRadius: 16,
                  padding: '16px 22px',
                  fontSize: 29,
                  fontWeight: 800,
                  color: '#0D0D0D',
                  textAlign: 'center',
                }}
              >
                {b}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const ComparisonVerdict: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rows = [
    { metric: 'Cup Profile', v60: 'Crisp & Tea-like', aero: 'Rich & Full Body' },
    { metric: 'Brew Time', v60: '~3:00 min ritual', aero: '~60 sec fast' },
    { metric: 'Cleanup', v60: 'Rinse paper cone', aero: 'Pop out puck' },
    { metric: 'Best For', v60: 'Slow mornings', aero: 'Speed & travel' },
  ];

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div
        style={{
          backgroundColor: '#FACC15',
          color: '#0D0D0D',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 34px',
          fontSize: 34,
          fontWeight: 900,
        }}
      >
        ☕ Final Verdict
      </div>

      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 24,
          padding: '24px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Header Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 1fr', gap: 10, paddingBottom: 10, borderBottom: '3px solid #0D0D0D' }}>
          <div style={{ fontSize: 24, fontWeight: 900, color: '#64748B' }}>Feature</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#0D0D0D', textAlign: 'center' }}>V60</div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#0D0D0D', textAlign: 'center' }}>AeroPress</div>
        </div>

        {rows.map((r, i) => {
          const ri = spring({ frame: Math.max(0, frame - i * 8), fps, config: { damping: 14, stiffness: 180 } });
          return (
            <div
              key={i}
              style={{
                opacity: ri,
                transform: `translateY(${(1 - ri) * 14}px)`,
                display: 'grid',
                gridTemplateColumns: '1.1fr 1fr 1fr',
                gap: 10,
                alignItems: 'center',
              }}
            >
              <div style={{ fontSize: 25, fontWeight: 800, color: '#162C4E' }}>{r.metric}</div>
              <div
                style={{
                  backgroundColor: '#F4EFE6',
                  border: '2px solid #0D0D0D',
                  borderRadius: 12,
                  padding: '12px 10px',
                  fontSize: 22,
                  fontWeight: 800,
                  color: '#0D0D0D',
                  textAlign: 'center',
                }}
              >
                {r.v60}
              </div>
              <div
                style={{
                  backgroundColor: '#B5E2F5',
                  border: '2px solid #0D0D0D',
                  borderRadius: 12,
                  padding: '12px 10px',
                  fontSize: 22,
                  fontWeight: 800,
                  color: '#0D0D0D',
                  textAlign: 'center',
                }}
              >
                {r.aero}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          backgroundColor: '#111315',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '14px 34px',
          fontSize: 28,
          fontWeight: 800,
        }}
      >
        💬 Comment V60 or AERO
      </div>
    </div>
  );
};

export const ComparisonShort: React.FC<PromptHackProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const isRtl = props.lang === 'ar';
  const brandHandle = props.brandHandle || '@Aawadallah';
  const brandBadge = props.brandBadge || 'A';

  const s1End = Math.round(durationInFrames * 0.20); // Hook: Side by side
  const s2End = Math.round(durationInFrames * 0.46); // V60 spotlight
  const s3End = Math.round(durationInFrames * 0.72); // AeroPress spotlight
  const s4End = Math.round(durationInFrames * 0.90); // Comparison table

  return (
    <AbsoluteFill style={{ backgroundColor: '#F4EFE6' }}>
      <Sequence from={0} durationInFrames={s1End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <HookSideBySide hookBadge={props.hookBadge} />
        </NeoCanvas>
      </Sequence>

      <Sequence from={s1End} durationInFrames={s2End - s1End}>
        <NeoCanvas theme="teal" isRtl={isRtl}>
          <BrewerSpotlight
            title="Hario V60"
            tag="☕ The Clarity Ritual"
            accentBg="#F4EFE6"
            bullets={[
              'Crisp, tea-like clarity',
              '3-minute mindful pour-over',
              'Shines with light roasts',
            ]}
          >
            <V60Svg size={270} startFrame={s1End} />
          </BrewerSpotlight>
        </NeoCanvas>
      </Sequence>

      <Sequence from={s2End} durationInFrames={s3End - s2End}>
        <NeoCanvas theme="sky" isRtl={isRtl}>
          <BrewerSpotlight
            title="AeroPress"
            tag="⚡ Speed & Full Body"
            accentBg="#B5E2F5"
            bullets={[
              'Rich, bold, syrupy body',
              'Done in ~60 seconds',
              'Travel-ready · Zero-mess puck',
            ]}
          >
            <AeroPressSvg size={270} startFrame={s2End} />
          </BrewerSpotlight>
        </NeoCanvas>
      </Sequence>

      <Sequence from={s3End} durationInFrames={s4End - s3End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <ComparisonVerdict />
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
