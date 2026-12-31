import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  ctaTitle: string;
  ctaSubtitle: string;
  isRtl?: boolean;
}

export const OutroCard: React.FC<Props> = ({ ctaTitle, ctaSubtitle, isRtl = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 50% 40%, #1E293B 0%, #070B14 75%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 80px 260px 80px',
        textAlign: 'center',
        direction: isRtl ? 'rtl' : 'ltr',
        fontFamily: isRtl
          ? '"SF Arabic", "Geeza Pro", -apple-system, BlinkMacSystemFont, sans-serif'
          : '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
      }}
    >
      <div
        style={{
          transform: `scale(${0.9 + pop * 0.1})`,
          color: '#FFFFFF',
          fontSize: 68,
          fontWeight: 900,
          lineHeight: 1.12,
          marginBottom: 28,
          letterSpacing: '-0.02em',
        }}
      >
        {ctaTitle}
      </div>
      <div
        style={{
          color: '#FACC15',
          fontSize: 40,
          fontWeight: 700,
          backgroundColor: 'rgba(250, 204, 21, 0.14)',
          border: '2px solid rgba(250, 204, 21, 0.5)',
          padding: '16px 36px',
          borderRadius: 999,
        }}
      >
        {ctaSubtitle}
      </div>
    </div>
  );
};
