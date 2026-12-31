import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { NEO_BORDER, NEO_MONO, NEO_SHADOW, NEO_SHADOW_SM } from './NeoCanvas';

interface Props {
  stepLabel: string;
  fileName: string;
  actionSubtitle: string;
  terminalCommand: string;
  actionBadge: string;
  isRtl: boolean;
}

export const NeoTerminalDemo: React.FC<Props> = ({
  stepLabel,
  fileName,
  actionSubtitle,
  terminalCommand,
  actionBadge,
  isRtl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const windowIn = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
  const bubbleIn = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 14, stiffness: 180 },
  });
  const cardIn = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const cmdStartFrame = 55;
  const typedCmdLen = Math.max(
    0,
    Math.min(terminalCommand.length, Math.floor((frame - cmdStartFrame) * 1.15))
  );
  const typedCmd = terminalCommand.slice(0, typedCmdLen);
  const showDone = frame > cmdStartFrame + Math.ceil(terminalCommand.length / 1.15) + 12;

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 28,
      }}
    >
      {/* White Neo-Brutalist Section Pill */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          color: '#0D0D0D',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '12px 32px',
          fontSize: 32,
          fontWeight: 900,
        }}
      >
        {stepLabel}
      </div>

      {/* Dark Terminal Window */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#111315',
          border: NEO_BORDER,
          boxShadow: '7px 7px 0px #0D0D0D',
          borderRadius: 24,
          overflow: 'hidden',
          transform: `scale(${0.92 + windowIn * 0.08})`,
        }}
      >
        {/* Titlebar */}
        <div
          style={{
            backgroundColor: '#23262A',
            padding: '18px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '2px solid #0D0D0D',
            direction: 'ltr',
          }}
        >
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#EF4444' }} />
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#F59E0B' }} />
            <div style={{ width: 16, height: 16, borderRadius: '50%', background: '#10B981' }} />
          </div>
          <span
            style={{
              color: '#D1D5DB',
              fontFamily: NEO_MONO,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {actionBadge} · Terminal
          </span>
          <div style={{ width: 58 }} />
        </div>

        {/* Terminal Body */}
        <div
          style={{
            padding: '34px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 26,
          }}
        >
          {/* User Prompt Bubble (Teal) */}
          <div
            style={{
              alignSelf: isRtl ? 'flex-start' : 'flex-end',
              opacity: bubbleIn,
              transform: `translateY(${(1 - bubbleIn) * 20}px)`,
              backgroundColor: '#52A7B8',
              color: '#FFFFFF',
              border: '2px solid #0D0D0D',
              borderRadius: 20,
              padding: '18px 26px',
              fontSize: 30,
              fontWeight: 800,
              maxWidth: '90%',
            }}
          >
            {actionSubtitle}
          </div>

          {/* Searching indicator */}
          <div
            style={{
              color: '#8ED2EC',
              fontFamily: NEO_MONO,
              fontSize: 24,
              fontWeight: 700,
              direction: 'ltr',
            }}
          >
            🔍 resolving context · {fileName}...
          </div>

          {/* Nested White Neo-Brutalist Result Card */}
          <div
            style={{
              opacity: cardIn,
              transform: `scale(${0.92 + cardIn * 0.08})`,
              backgroundColor: '#FFFFFF',
              border: NEO_BORDER,
              boxShadow: NEO_SHADOW_SM,
              borderRadius: 18,
              padding: '24px 26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
              <span
                style={{
                  color: '#0D0D0D',
                  fontSize: 32,
                  fontWeight: 900,
                  unicodeBidi: 'plaintext',
                }}
              >
                {fileName}
              </span>
              <span style={{ color: '#4B5563', fontSize: 24, fontWeight: 600 }}>
                {actionSubtitle}
              </span>
            </div>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: '50%',
                backgroundColor: '#52A7B8',
                color: '#FFFFFF',
                border: '2px solid #0D0D0D',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 28,
                fontWeight: 900,
                flexShrink: 0,
              }}
            >
              ✓
            </div>
          </div>

          {/* Typewriter CLI Command (always LTR) */}
          <div
            style={{
              backgroundColor: '#1A1E24',
              border: '2px solid #374151',
              borderRadius: 16,
              padding: '20px 24px',
              fontFamily: NEO_MONO,
              fontSize: 25,
              color: '#F9FAFB',
              direction: 'ltr',
              textAlign: 'left',
              lineHeight: 1.4,
            }}
          >
            <span style={{ color: '#52A7B8', fontWeight: 800 }}>$ </span>
            {typedCmd}
            {!showDone ? (
              <span style={{ opacity: frame % 12 < 6 ? 1 : 0, color: '#8ED2EC' }}>▌</span>
            ) : null}
          </div>

          {/* Success Line */}
          {showDone ? (
            <div
              style={{
                color: '#34D399',
                fontFamily: NEO_MONO,
                fontSize: 26,
                fontWeight: 800,
                direction: 'ltr',
              }}
            >
              ✓ Ready & verified
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
