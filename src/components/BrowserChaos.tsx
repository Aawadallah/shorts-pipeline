import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  hookBadge: string;
  chaosTitle?: string;
  chaosTag?: string;
  messyTabs: string[];
  rawCsvRows: string[];
  isRtl?: boolean;
}

export const BrowserChaos: React.FC<Props> = ({
  hookBadge,
  chaosTitle = 'The Slow Manual Way',
  chaosTag = 'Wasting time...',
  messyTabs,
  rawCsvRows,
  isRtl = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Rapid kinetic zoom in during the first 2 seconds
  const scale = interpolate(frame, [0, 50, 85], [1.0, 1.14, 1.24], {
    extrapolateRight: 'clamp',
  });

  // Subtle jitter to emphasize spreadsheet chaos
  const shakeX = Math.sin(frame * 0.9) * 3;
  const shakeY = Math.cos(frame * 1.1) * 2;

  const badgeScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 220 },
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 50% 25%, #2B1320 0%, #0B0F19 72%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingTop: 150,
        position: 'relative',
        overflow: 'hidden',
        direction: isRtl ? 'rtl' : 'ltr',
        fontFamily: isRtl
          ? '"SF Arabic", "Geeza Pro", -apple-system, BlinkMacSystemFont, sans-serif'
          : '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
      }}
    >
      {/* Top Hook Banner */}
      <div
        style={{
          transform: `scale(${badgeScale})`,
          backgroundColor: '#EF4444',
          color: '#FFFFFF',
          fontSize: 52,
          fontWeight: 900,
          padding: '18px 40px',
          borderRadius: 24,
          boxShadow: '0 18px 45px rgba(239, 68, 68, 0.45)',
          marginBottom: 46,
          letterSpacing: isRtl ? '0' : '-0.02em',
          textTransform: isRtl ? 'none' : 'uppercase',
          zIndex: 10,
        }}
      >
        {hookBadge}
      </div>

      {/* Messy Browser Window */}
      <div
        style={{
          width: 960,
          height: 820,
          backgroundColor: '#111827',
          borderRadius: 28,
          border: '2px solid rgba(239, 68, 68, 0.5)',
          boxShadow: '0 30px 90px rgba(0,0,0,0.65)',
          overflow: 'hidden',
          transform: `scale(${scale}) translate(${shakeX}px, ${shakeY}px)`,
        }}
      >
        {/* 15 Cramped Tabs */}
        <div
          style={{
            display: 'flex',
            backgroundColor: '#1F2937',
            padding: '14px 14px 0 14px',
            gap: 4,
            borderBottom: '1px solid #374151',
          }}
        >
          {messyTabs.slice(0, 14).map((tab, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                minWidth: 0,
                backgroundColor: i === 4 ? '#111827' : '#2D3748',
                color: i === 4 ? '#F9FAFB' : '#9CA3AF',
                fontSize: 15,
                fontWeight: 600,
                padding: '10px 6px',
                borderTopLeftRadius: 10,
                borderTopRightRadius: 10,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                borderTop: i === 4 ? '3px solid #EF4444' : 'none',
              }}
            >
              {tab}
            </div>
          ))}
        </div>

        {/* Fake Messy Spreadsheet */}
        <div style={{ padding: 28 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <span style={{ color: '#F87171', fontSize: 26, fontWeight: 700 }}>
              {chaosTitle}
            </span>
            <span
              style={{
                backgroundColor: 'rgba(239,68,68,0.2)',
                color: '#FCA5A5',
                fontSize: 22,
                fontWeight: 700,
                padding: '6px 16px',
                borderRadius: 12,
              }}
            >
              {chaosTag}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontSize: 22,
            }}
          >
            {rawCsvRows.map((row, idx) => {
              const highlight = (Math.floor(frame / 6) % rawCsvRows.length) === idx;
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: highlight ? 'rgba(239, 68, 68, 0.28)' : '#1E293B',
                    color: highlight ? '#FEF2F2' : '#94A3B8',
                    padding: '14px 18px',
                    borderRadius: 10,
                    borderLeft: highlight ? '6px solid #EF4444' : '6px solid transparent',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {row}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
