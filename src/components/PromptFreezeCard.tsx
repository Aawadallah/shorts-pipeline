import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  promptBanner?: string;
  promptTitle: string;
  promptLines: string[];
  isRtl?: boolean;
}

export const PromptFreezeCard: React.FC<Props> = ({
  promptBanner = '⏸ PAUSE TO SCREENSHOT',
  promptTitle,
  promptLines,
  isRtl = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 50% 25%, #1E1B4B 0%, #070B14 75%)',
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
      {/* Freeze-frame Screenshot Callout */}
      <div
        style={{
          backgroundColor: 'rgba(250, 204, 21, 0.16)',
          border: '2px solid #FACC15',
          color: '#FDE047',
          fontSize: 30,
          fontWeight: 800,
          padding: '12px 30px',
          borderRadius: 999,
          marginBottom: 34,
          letterSpacing: '0.04em',
        }}
      >
        {promptBanner}
      </div>

      {/* Main Prompt Card */}
      <div
        style={{
          width: 940,
          backgroundColor: '#0F172A',
          borderRadius: 36,
          border: '2px solid rgba(129, 140, 248, 0.5)',
          padding: '44px 48px',
          boxShadow: '0 30px 90px rgba(79, 70, 229, 0.25)',
          transform: `scale(${0.94 + cardIn * 0.06})`,
        }}
      >
        <div
          style={{
            color: '#A5B4FC',
            fontSize: 34,
            fontWeight: 800,
            marginBottom: 32,
          }}
        >
          {promptTitle}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {promptLines.map((line, idx) => {
            const lineIn = spring({
              frame: Math.max(0, frame - idx * 14),
              fps,
              config: { damping: 16, stiffness: 160 },
            });
            return (
              <div
                key={idx}
                style={{
                  opacity: lineIn,
                  transform: `translateY(${(1 - lineIn) * 24}px)`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 22,
                  backgroundColor: '#1E293B',
                  padding: '26px 28px',
                  borderRadius: 22,
                  borderLeft: isRtl ? 'none' : '8px solid #818CF8',
                  borderRight: isRtl ? '8px solid #818CF8' : 'none',
                }}
              >
                <div
                  style={{
                    minWidth: 50,
                    height: 50,
                    borderRadius: 14,
                    backgroundColor: '#4F46E5',
                    color: '#FFFFFF',
                    fontSize: 28,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {idx + 1}
                </div>
                <div
                  style={{
                    color: '#F8FAFC',
                    fontSize: 34,
                    fontWeight: 600,
                    lineHeight: 1.38,
                    unicodeBidi: 'plaintext',
                  }}
                >
                  {line}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
