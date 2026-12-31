import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { PromptHackProps } from '../types';

interface Props {
  resultTitle: string;
  resultBadge: string;
  resultRows: PromptHackProps['resultRows'];
  isRtl?: boolean;
}

const STATUS_COLORS = {
  ok: { bg: 'rgba(16, 185, 129, 0.16)', text: '#34D399', border: '#10B981' },
  warn: { bg: 'rgba(245, 158, 11, 0.16)', text: '#FBBF24', border: '#F59E0B' },
  alert: { bg: 'rgba(239, 68, 68, 0.16)', text: '#F87171', border: '#EF4444' },
};

export const ResultTable: React.FC<Props> = ({
  resultTitle,
  resultBadge,
  resultRows,
  isRtl = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 50% 25%, #063A2C 0%, #070B14 75%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 155,
        direction: isRtl ? 'rtl' : 'ltr',
        fontFamily: isRtl
          ? '"SF Arabic", "Geeza Pro", -apple-system, BlinkMacSystemFont, sans-serif'
          : '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
      }}
    >
      {/* Speed Badge */}
      <div
        style={{
          transform: `scale(${headerIn})`,
          backgroundColor: '#10B981',
          color: '#04231A',
          fontSize: 34,
          fontWeight: 900,
          padding: '12px 32px',
          borderRadius: 999,
          marginBottom: 32,
          boxShadow: '0 14px 40px rgba(16, 185, 129, 0.35)',
        }}
      >
        ⚡ {resultBadge}
      </div>

      {/* Clean Output Card */}
      <div
        style={{
          width: 940,
          backgroundColor: '#0F172A',
          borderRadius: 36,
          border: '2px solid rgba(16, 185, 129, 0.45)',
          padding: '40px 44px',
          boxShadow: '0 30px 90px rgba(0, 0, 0, 0.6)',
        }}
      >
        <div
          style={{
            color: '#F8FAFC',
            fontSize: 40,
            fontWeight: 800,
            marginBottom: 28,
          }}
        >
          {resultTitle}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {resultRows.map((row, idx) => {
            const rowIn = spring({
              frame: Math.max(0, frame - idx * 8),
              fps,
              config: { damping: 16, stiffness: 180 },
            });
            const palette = STATUS_COLORS[row.status];

            return (
              <div
                key={idx}
                style={{
                  opacity: rowIn,
                  transform: `translateX(${(1 - rowIn) * (isRtl ? 36 : -36)}px)`,
                  backgroundColor: '#1E293B',
                  borderRadius: 20,
                  padding: '22px 26px',
                  borderLeft: isRtl ? 'none' : `8px solid ${palette.border}`,
                  borderRight: isRtl ? `8px solid ${palette.border}` : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 20,
                }}
              >
                <div style={{ color: '#CBD5E1', fontSize: 30, fontWeight: 700 }}>
                  {row.label}
                </div>
                <div
                  style={{
                    backgroundColor: palette.bg,
                    color: palette.text,
                    fontSize: 28,
                    fontWeight: 800,
                    padding: '8px 20px',
                    borderRadius: 12,
                    textAlign: 'right',
                  }}
                >
                  {row.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
