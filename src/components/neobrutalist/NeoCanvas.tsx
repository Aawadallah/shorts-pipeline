import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export type NeoTheme = 'cream' | 'teal' | 'sky';

const BACKGROUNDS: Record<NeoTheme, string> = {
  cream: '#F4EFE6',
  teal: 'linear-gradient(160deg, #5CA9B8 0%, #4393A5 100%)',
  sky: 'linear-gradient(160deg, #DDF0F7 0%, #AEDAF0 100%)',
};

export const NEO_FONT_AR =
  '"SF Arabic", "Geeza Pro", -apple-system, BlinkMacSystemFont, sans-serif';
export const NEO_FONT_EN =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif';
export const NEO_MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, monospace';

export const NEO_BORDER = '3px solid #0D0D0D';
export const NEO_SHADOW = '5px 5px 0px #0D0D0D';
export const NEO_SHADOW_SM = '3px 3px 0px #0D0D0D';

interface CanvasProps {
  theme: NeoTheme;
  isRtl: boolean;
  children: React.ReactNode;
}

export const NeoCanvas: React.FC<CanvasProps> = ({ theme, isRtl, children }) => {
  const frame = useCurrentFrame();

  const drift1 = Math.sin(frame * 0.03) * 14;
  const drift2 = Math.cos(frame * 0.025) * 16;
  const spin = frame * 0.35;

  const accentStroke = theme === 'teal' ? 'rgba(255,255,255,0.28)' : 'rgba(82,167,184,0.35)';
  const dotColor = theme === 'teal' ? 'rgba(255,255,255,0.16)' : 'rgba(13,13,13,0.09)';

  return (
    <AbsoluteFill
      style={{
        background: BACKGROUNDS[theme],
        direction: isRtl ? 'rtl' : 'ltr',
        fontFamily: isRtl ? NEO_FONT_AR : NEO_FONT_EN,
        overflow: 'hidden',
      }}
    >
      {/* Subtle Dot-Grid Texture */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${dotColor} 2px, transparent 2px)`,
          backgroundSize: '36px 36px',
          pointerEvents: 'none',
        }}
      />

      {/* Slowly Drifting Geometric Wireframe Accents */}
      <div
        style={{
          position: 'absolute',
          top: 230 + drift1,
          left: 70,
          width: 46,
          height: 46,
          border: `3px solid ${accentStroke}`,
          borderRadius: 10,
          transform: `rotate(${18 + spin}deg)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 320 + drift2,
          right: 85,
          width: 54,
          height: 54,
          border: `3px solid ${accentStroke}`,
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 430 - drift1,
          left: 90,
          color: accentStroke,
          fontSize: 48,
          fontWeight: 800,
          transform: `rotate(${-spin * 0.6}deg)`,
          pointerEvents: 'none',
        }}
      >
        +
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 500 + drift2,
          right: 110,
          color: accentStroke,
          fontSize: 44,
          fontWeight: 800,
          transform: `rotate(${spin * 0.5}deg)`,
          pointerEvents: 'none',
        }}
      >
        ×
      </div>

      {/* Main Content Area (Leaves top header & bottom 22% Shorts UI safe zone clear) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          paddingTop: 195,
          paddingBottom: 420,
          paddingLeft: 56,
          paddingRight: 56,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

interface TopHeaderProps {
  brandHandle: string;
  brandBadge: string;
  darkOnLight?: boolean;
}

export const NeoTopHeader: React.FC<TopHeaderProps> = ({
  brandHandle,
  brandBadge,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 64,
        left: 56,
        right: 56,
        zIndex: 40,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        direction: 'ltr',
        fontFamily: NEO_FONT_EN,
      }}
    >
      {/* Brand Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            backgroundColor: '#0A1628',
            border: NEO_BORDER,
            boxShadow: NEO_SHADOW_SM,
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
        <div
          style={{
            backgroundColor: '#FFFFFF',
            color: '#0D0D0D',
            border: NEO_BORDER,
            boxShadow: NEO_SHADOW_SM,
            borderRadius: 999,
            padding: '8px 22px',
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: '-0.01em',
          }}
        >
          {brandHandle}
        </div>
      </div>

      {/* Slim Horizontal Progress Bar */}
      <div
        style={{
          width: '100%',
          height: 12,
          backgroundColor: 'rgba(255, 255, 255, 0.85)',
          border: '2px solid #0D0D0D',
          borderRadius: 999,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: '#52A7B8',
          }}
        />
      </div>
    </div>
  );
};
