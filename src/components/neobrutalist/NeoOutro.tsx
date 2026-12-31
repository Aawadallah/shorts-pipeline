import React from 'react';
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { NEO_BORDER, NEO_FONT_EN, NEO_SHADOW } from './NeoCanvas';

interface Props {
  brandHandle: string;
  brandBadge: string;
  isRtl: boolean;
}

export const NeoOutro: React.FC<Props> = ({ brandHandle, brandBadge, isRtl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const avatarPop = spring({ frame, fps, config: { damping: 12, stiffness: 190 } });
  const pillPop = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 30,
        textAlign: 'center',
      }}
    >
      {/* Circular Neo-Brutalist Avatar Logo */}
      <div
        style={{
          transform: `scale(${0.8 + avatarPop * 0.2})`,
          width: 210,
          height: 210,
          borderRadius: '50%',
          backgroundColor: '#0A1628',
          border: '5px solid #0D0D0D',
          boxShadow: '7px 7px 0px #0D0D0D',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img
          src={staticFile('logo.png')}
          style={{ width: '110%', height: '110%', objectFit: 'cover' }}
        />
      </div>

      {/* Channel Handle */}
      <div
        style={{
          color: '#0D0D0D',
          fontFamily: NEO_FONT_EN,
          fontSize: 60,
          fontWeight: 900,
          letterSpacing: '-0.02em',
          direction: 'ltr',
        }}
      >
        {brandHandle}
      </div>

      {/* Tilted Teal Follow Pill */}
      <div
        style={{
          transform: `scale(${0.85 + pillPop * 0.15}) rotate(-2.5deg)`,
          backgroundColor: '#52A7B8',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 999,
          padding: '20px 52px',
          fontSize: 44,
          fontWeight: 900,
        }}
      >
        {isRtl ? 'تابعني • Follow' : 'Follow • Subscribe'}
      </div>
    </div>
  );
};
