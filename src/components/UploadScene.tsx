import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface Props {
  fileName: string;
  stepLabel?: string;
  actionBadge?: string;
  actionSubtitle?: string;
  isRtl?: boolean;
}

export const UploadScene: React.FC<Props> = ({
  fileName,
  stepLabel = 'The Smarter Way',
  actionBadge = 'PRO',
  actionSubtitle = 'Ready to run automatically',
  isRtl = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const windowIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  // Card drops cleanly into the workspace
  const dropProgress = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 14, stiffness: 140 },
  });

  const fileY = interpolate(dropProgress, [0, 1], [-180, 0]);
  const fileRotate = interpolate(dropProgress, [0, 1], [-6, 0]);
  const isDropped = frame > 28;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 50% 25%, #0F2942 0%, #070B14 75%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 180,
        direction: isRtl ? 'rtl' : 'ltr',
        fontFamily: isRtl
          ? '"SF Arabic", "Geeza Pro", -apple-system, BlinkMacSystemFont, sans-serif'
          : '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
      }}
    >
      <div
        style={{
          color: '#38BDF8',
          fontSize: 34,
          fontWeight: 800,
          letterSpacing: isRtl ? '0' : '0.08em',
          textTransform: isRtl ? 'none' : 'uppercase',
          marginBottom: 28,
        }}
      >
        {stepLabel}
      </div>

      {/* Clean AI Workspace Card */}
      <div
        style={{
          width: 920,
          padding: 48,
          backgroundColor: '#0F172A',
          borderRadius: 36,
          border: '2px solid rgba(56, 189, 248, 0.35)',
          boxShadow: '0 30px 90px rgba(0, 0, 0, 0.6)',
          transform: `scale(${interpolate(windowIn, [0, 1], [0.92, 1])})`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 36,
        }}
      >
        {/* Window dots */}
        <div style={{ width: '100%', display: 'flex', gap: 12 }}>
          <div style={{ width: 18, height: 18, borderRadius: 9, background: '#EF4444' }} />
          <div style={{ width: 18, height: 18, borderRadius: 9, background: '#F59E0B' }} />
          <div style={{ width: 18, height: 18, borderRadius: 9, background: '#10B981' }} />
        </div>

        {/* Dropzone */}
        <div
          style={{
            width: '100%',
            height: 440,
            borderRadius: 28,
            border: isDropped
              ? '3px solid #10B981'
              : '3px dashed rgba(56, 189, 248, 0.6)',
            backgroundColor: isDropped
              ? 'rgba(16, 185, 129, 0.08)'
              : 'rgba(56, 189, 248, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
          }}
        >
          {/* Floating CSV File Pill */}
          <div
            style={{
              transform: `translateY(${fileY}px) rotate(${fileRotate}deg)`,
              backgroundColor: '#1E293B',
              border: '2px solid #38BDF8',
              borderRadius: 24,
              padding: '28px 44px',
              display: 'flex',
              alignItems: 'center',
              gap: 24,
              boxShadow: '0 20px 50px rgba(56, 189, 248, 0.25)',
            }}
          >
            <div
              style={{
                minWidth: 76,
                height: 68,
                padding: '0 14px',
                borderRadius: 16,
                backgroundColor: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#06281E',
                fontWeight: 900,
                fontSize: 24,
              }}
            >
              {actionBadge}
            </div>
            <div>
              <div style={{ color: '#F8FAFC', fontSize: 34, fontWeight: 800 }}>
                {fileName}
              </div>
              <div style={{ color: '#94A3B8', fontSize: 24, marginTop: 4 }}>
                {isDropped ? actionSubtitle : 'Loading shortcut...'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
