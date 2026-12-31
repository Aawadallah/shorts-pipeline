import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { CaptionWord } from '../types';

const WORDS_PER_PAGE = 3;

export const Captions: React.FC<{ captions: CaptionWord[]; isRtl?: boolean }> = ({
  captions,
  isRtl = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  if (!captions || captions.length === 0) {
    return null;
  }

  // Group words into short punchy 3-word pages
  const pages: CaptionWord[][] = [];
  for (let i = 0; i < captions.length; i += WORDS_PER_PAGE) {
    pages.push(captions.slice(i, i + WORDS_PER_PAGE));
  }

  const activePage = pages.find((page, idx) => {
    const start = page[0].startMs;
    const nextStart = pages[idx + 1]?.[0]?.startMs ?? page[page.length - 1].endMs + 400;
    return currentMs >= start && currentMs < nextStart;
  });

  if (!activePage) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: 60,
        right: 120, // Safe margin from YouTube right-side Like/Comment buttons
        bottom: 260, // Cleanly below Neo-Brutalist cards and above YouTube's bottom overlay
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 14,
        direction: isRtl ? 'rtl' : 'ltr',
        zIndex: 50,
        pointerEvents: 'none',
      }}
    >
      {activePage.map((word, idx) => {
        const isActive = currentMs >= word.startMs && currentMs <= word.endMs + 80;
        return (
          <span
            key={`${word.startMs}-${idx}`}
            style={{
              fontFamily: isRtl
                ? '"SF Arabic", "Geeza Pro", -apple-system, BlinkMacSystemFont, sans-serif'
                : '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif',
              fontSize: isRtl ? 52 : 54,
              fontWeight: 900,
              letterSpacing: isRtl ? '0' : '-0.02em',
              textTransform: isRtl ? 'none' : 'uppercase',
              color: isActive ? '#0B0F19' : '#FFFFFF',
              backgroundColor: isActive ? '#FACC15' : 'rgba(11, 15, 25, 0.78)',
              padding: '8px 20px',
              borderRadius: 18,
              transform: isActive ? 'scale(1.08)' : 'scale(1)',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.45)',
              textShadow: isActive ? 'none' : '0 3px 10px rgba(0,0,0,0.8)',
              lineHeight: 1.1,
            }}
          >
            {word.text.trim()}
          </span>
        );
      })}
    </div>
  );
};
