import React from 'react';
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { NEO_BORDER, NEO_SHADOW, NEO_SHADOW_SM } from './NeoCanvas';

interface Props {
  keyword: string;
  ctaTitle: string;
  brandBadge: string;
  isRtl: boolean;
}

export const NeoCommentCTA: React.FC<Props> = ({
  keyword,
  ctaTitle,
  brandBadge,
  isRtl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 190 } });
  const inputIn = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  const toastIn = spring({
    frame: Math.max(0, frame - 32),
    fps,
    config: { damping: 13, stiffness: 180 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 32,
        textAlign: 'center',
      }}
    >
      {/* Stacked Headline + Tilted Teal Keyword Box */}
      <div
        style={{
          color: '#0D0D0D',
          fontSize: 54,
          fontWeight: 900,
          lineHeight: 1.15,
        }}
      >
        {isRtl ? 'اكتب في التعليقات' : 'Comment'}
      </div>

      <div
        style={{
          transform: `scale(${0.85 + pop * 0.15}) rotate(-2.5deg)`,
          backgroundColor: '#52A7B8',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 22,
          padding: '18px 48px',
          fontSize: 58,
          fontWeight: 900,
        }}
      >
        “{keyword}”
      </div>

      <div
        style={{
          color: '#162C4E',
          fontSize: 34,
          fontWeight: 800,
          maxWidth: '90%',
        }}
      >
        {ctaTitle}
      </div>

      {/* White Pill Comment Input Mockup */}
      <div
        style={{
          width: '92%',
          opacity: inputIn,
          transform: `translateY(${(1 - inputIn) * 28}px)`,
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 999,
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: '50%',
              backgroundColor: '#0A1628',
              border: '2.5px solid #0D0D0D',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Img
              src={staticFile('logo.png')}
              style={{ width: '112%', height: '112%', objectFit: 'cover' }}
            />
          </div>
          <span style={{ color: '#0D0D0D', fontSize: 32, fontWeight: 800 }}>
            {keyword}
          </span>
        </div>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            backgroundColor: '#52A7B8',
            color: '#FFFFFF',
            border: '2.5px solid #0D0D0D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
            fontWeight: 900,
          }}
        >
          ➤
        </div>
      </div>

      {/* Dark Notification Toast */}
      <div
        style={{
          width: '92%',
          opacity: toastIn,
          transform: `translateY(${(1 - toastIn) * 30}px)`,
          backgroundColor: '#111315',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW_SM,
          borderRadius: 20,
          padding: '20px 26px',
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          textAlign: isRtl ? 'right' : 'left',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            backgroundColor: '#52A7B8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 26,
            flexShrink: 0,
          }}
        >
          🔗
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ color: '#8ED2EC', fontSize: 22, fontWeight: 800 }}>
            {isRtl ? 'رسالة جديدة' : 'New message'}
          </span>
          <span style={{ color: '#F9FAFB', fontSize: 26, fontWeight: 700 }}>
            {isRtl ? `الرابط وطريقة التثبيت لـ ${keyword}` : `Full link & setup guide for ${keyword}`}
          </span>
        </div>
      </div>
    </div>
  );
};
