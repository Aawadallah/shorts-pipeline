import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { NEO_BORDER, NEO_MONO, NEO_SHADOW, NEO_SHADOW_SM } from './NeoCanvas';

interface Props {
  hookBadge: string;
  searchQuery: string;
  items: string[];
  isRtl: boolean;
}

const ICONS = ['⚡', '🔍', '📂', '⚙️', '🧠', '📊', '💻', '🔗', '📝', '🚀', '🛡️', '✨'];

export const NeoHookGrid: React.FC<Props> = ({
  hookBadge,
  searchQuery,
  items,
  isRtl,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cards = items.slice(0, 12);
  while (cards.length < 12) {
    cards.push(`item ${cards.length + 1}`);
  }

  const typedLen = Math.min(searchQuery.length, Math.floor(frame * 0.9));
  const typedText = searchQuery.slice(0, typedLen);

  const hookPop = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  const badgePop = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 10, stiffness: 220 },
  });

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 32,
      }}
    >
      {/* Tilted Teal Hook Banner */}
      <div
        style={{
          transform: `scale(${0.85 + hookPop * 0.15}) rotate(-2deg)`,
          backgroundColor: '#52A7B8',
          color: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 20,
          padding: '18px 38px',
          fontSize: isRtl ? 46 : 44,
          fontWeight: 900,
          textAlign: 'center',
          lineHeight: 1.25,
        }}
      >
        {hookBadge}
      </div>

      {/* Neo-Brutalist Search Bar */}
      <div
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          border: NEO_BORDER,
          boxShadow: NEO_SHADOW,
          borderRadius: 999,
          padding: '20px 30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            minWidth: 0,
            flex: 1,
          }}
        >
          <span
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: '#B5E2F5',
              border: '2px solid #0D0D0D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 24,
              flexShrink: 0,
            }}
          >
            ✦
          </span>
          <span
            style={{
              color: '#0D0D0D',
              fontSize: 30,
              fontWeight: 800,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              unicodeBidi: 'plaintext',
            }}
          >
            {typedText}
            <span style={{ opacity: frame % 16 < 8 ? 1 : 0, color: '#52A7B8' }}>|</span>
          </span>
        </div>
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: '50%',
            backgroundColor: '#162C4E',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            flexShrink: 0,
          }}
        >
          🔍
        </div>
      </div>

      {/* 3x4 Grid of Minimalist Neo-Brutalist Cards */}
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20,
        }}
      >
        {cards.map((label, idx) => {
          const cardIn = spring({
            frame: Math.max(0, frame - Math.floor(idx * 1.6)),
            fps,
            config: { damping: 14, stiffness: 190 },
          });
          const isBlue = idx % 2 === 1;
          const isFeatured = idx === 4;

          return (
            <div
              key={idx}
              style={{
                position: 'relative',
                opacity: cardIn,
                transform: `scale(${0.8 + cardIn * 0.2})`,
                backgroundColor: isFeatured ? '#8ED2EC' : isBlue ? '#B5E2F5' : '#FFFFFF',
                border: NEO_BORDER,
                boxShadow: NEO_SHADOW_SM,
                borderRadius: 18,
                padding: '22px 14px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                minHeight: 136,
              }}
            >
              {isFeatured ? (
                <div
                  style={{
                    position: 'absolute',
                    top: -16,
                    right: isRtl ? 'auto' : -12,
                    left: isRtl ? -12 : 'auto',
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    backgroundColor: '#162C4E',
                    color: '#FFFFFF',
                    border: '3px solid #0D0D0D',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    fontWeight: 900,
                    transform: `scale(${badgePop})`,
                  }}
                >
                  ?
                </div>
              ) : null}

              <span style={{ fontSize: 34 }}>{ICONS[idx % ICONS.length]}</span>
              <span
                style={{
                  color: '#0D0D0D',
                  fontSize: 22,
                  fontWeight: 800,
                  fontFamily: /^[a-zA-Z0-9_.\- /]+$/.test(label) ? NEO_MONO : 'inherit',
                  textAlign: 'center',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
