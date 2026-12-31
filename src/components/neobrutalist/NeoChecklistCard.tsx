import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { PromptHackProps } from '../../types';
import { NEO_BORDER, NEO_SHADOW, NEO_SHADOW_SM } from './NeoCanvas';

interface Props {
  badgeText: string;
  cardTitle: string;
  promptLines: string[];
  resultRows: PromptHackProps['resultRows'];
  isRtl: boolean;
}

const PILL_COLORS = {
  ok: { bg: '#B5E2F5', text: '#0D0D0D' },
  warn: { bg: '#FDE68A', text: '#0D0D0D' },
  alert: { bg: '#FCA5A5', text: '#0D0D0D' },
};

export const NeoChecklistCard: React.FC<Props> = ({
  badgeText,
  cardTitle,
  promptLines,
  resultRows,
  isRtl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const badgeIn = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const cardIn = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 30,
      }}
    >
      {/* Dark Navy Header Pill */}
      <div
        style={{
          transform: `scale(${0.85 + badgeIn * 0.15})`,
          backgroundColor: '#162C4E',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 999,
          padding: '14px 36px',
          fontSize: 34,
          fontWeight: 900,
        }}
      >
        ⚡ {badgeText}
      </div>

      {/* Slightly Tilted White Neo-Brutalist Checklist Card */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 24,
          padding: '34px 34px',
          transform: `scale(${0.92 + cardIn * 0.08}) rotate(${isRtl ? '1deg' : '-1deg'})`,
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
        }}
      >
        <div
          style={{
            color: '#0D0D0D',
            fontSize: 36,
            fontWeight: 900,
            borderBottom: '3px solid #0D0D0D',
            paddingBottom: 16,
          }}
        >
          {cardTitle}
        </div>

        {/* 3 Numbered Steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {promptLines.slice(0, 3).map((line, idx) => {
            const rowIn = spring({
              frame: Math.max(0, frame - 16 - idx * 10),
              fps,
              config: { damping: 15, stiffness: 180 },
            });
            return (
              <div
                key={idx}
                style={{
                  opacity: rowIn,
                  transform: `translateY(${(1 - rowIn) * 18}px)`,
                  backgroundColor: '#F4EFE6',
                  border: '2.5px solid #0D0D0D',
                  boxShadow: NEO_SHADOW_SM,
                  borderRadius: 16,
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                <div
                  style={{
                    minWidth: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: '#52A7B8',
                    color: '#FFFFFF',
                    border: '2.5px solid #0D0D0D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 900,
                  }}
                >
                  {idx + 1}
                </div>
                <span
                  style={{
                    color: '#0D0D0D',
                    fontSize: 28,
                    fontWeight: 700,
                    lineHeight: 1.35,
                    unicodeBidi: 'plaintext',
                  }}
                >
                  {line}
                </span>
              </div>
            );
          })}
        </div>

        {/* Key Metrics Row */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 14,
            marginTop: 6,
          }}
        >
          {resultRows.slice(0, 4).map((row, idx) => {
            const pillIn = spring({
              frame: Math.max(0, frame - 52 - idx * 6),
              fps,
              config: { damping: 14, stiffness: 180 },
            });
            const colors = PILL_COLORS[row.status];
            return (
              <div
                key={idx}
                style={{
                  opacity: pillIn,
                  transform: `scale(${0.9 + pillIn * 0.1})`,
                  backgroundColor: colors.bg,
                  border: '2.5px solid #0D0D0D',
                  borderRadius: 14,
                  padding: '14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <span style={{ color: '#162C4E', fontSize: 21, fontWeight: 700 }}>
                  {row.label}
                </span>
                <span style={{ color: colors.text, fontSize: 25, fontWeight: 900 }}>
                  {row.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
