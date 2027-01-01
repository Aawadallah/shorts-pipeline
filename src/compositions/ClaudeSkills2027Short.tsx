import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import { CaptionWordSchema } from '../types';

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", system-ui, sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Monaco, monospace';
const CORAL = '#D97757';
const AMBER = '#FACC15';

export const ClaudeSkillItemSchema = z.object({
  rank: z.number(),
  name: z.string(),
  desc: z.string(),
  repo: z.string().optional(),
  color: z.string(),
  icon: z.string(),
});

export const ClaudeSkills2027PropsSchema = z.object({
  slug: z.string(),
  composition: z.string().optional(),
  channel: z.string().optional(),
  lang: z.enum(['en', 'ar']).default('en'),
  style: z.enum(['dark', 'neobrutalist']).default('dark'),
  showCaptions: z.boolean().default(true),
  brandHandle: z.string().default('@Aawadallah'),
  brandBadge: z.string().default('A'),
  audioFile: z.string().optional(),
  bgmFile: z.string().optional(),
  durationInSeconds: z.number().default(42),
  captions: z.array(CaptionWordSchema).default([]),
  scenes: z
    .array(
      z.object({
        id: z.string(),
        startSec: z.number(),
        endSec: z.number(),
      })
    )
    .optional(),
  skills: z.array(ClaudeSkillItemSchema).default([]),
  voiceoverScript: z.string(),
  youtube: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
    categoryId: z.string().optional(),
    playlistKey: z.string().optional(),
    pinnedQuestion: z.string().optional(),
    pinnedComment: z.string().optional(),
  }),
});

export type ClaudeSkills2027Props = z.infer<typeof ClaudeSkills2027PropsSchema>;
type SkillItem = z.infer<typeof ClaudeSkillItemSchema>;

const Starburst: React.FC<{ size?: number; color?: string }> = ({
  size = 110,
  color = CORAL,
}) => {
  const frame = useCurrentFrame();
  const rot = frame * 0.85;
  const pulse = 1 + Math.sin(frame * 0.14) * 0.05;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{
        transform: `rotate(${rot}deg) scale(${pulse})`,
        filter: `drop-shadow(0 0 22px ${color}88)`,
      }}
    >
      {[0, 30, 60, 90, 120, 150].map((deg) => (
        <rect
          key={deg}
          x="45"
          y="7"
          width="10"
          height="86"
          rx="5"
          fill={color}
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="15" fill={color} />
    </svg>
  );
};

const SceneWrap: React.FC<{
  durationInFrames: number;
  isFirst: boolean;
  isLast: boolean;
  children: React.ReactNode;
}> = ({ durationInFrames, isFirst, isLast, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, 7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeOut = isLast
    ? 1
    : interpolate(frame, [Math.max(1, durationInFrames - 7), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const push = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.022], {
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
        transform: `scale(${push})`,
        paddingTop: 198,
        paddingBottom: 470,
        paddingLeft: 48,
        paddingRight: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 11, stiffness: 190 } });
  const chips = ['/REA', '/Caveman', '/Superpowers', '/GStack', '/Graphify', '/Impeccable'];
  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 30,
      }}
    >
      <div
        style={{
          padding: '12px 28px',
          borderRadius: 999,
          backgroundColor: AMBER,
          color: '#060A12',
          fontSize: 24,
          fontWeight: 950,
          letterSpacing: '0.07em',
          boxShadow: '0 0 36px rgba(250,204,21,0.5)',
        }}
      >
        2027 DEVELOPER CHEAT SHEET
      </div>

      <div
        style={{
          width: '100%',
          background: 'linear-gradient(180deg, rgba(22, 26, 40, 0.94) 0%, rgba(10, 13, 22, 0.97) 100%)',
          border: `3px solid ${CORAL}`,
          borderRadius: 38,
          padding: '50px 36px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
          boxShadow: `0 30px 80px rgba(0,0,0,0.75), 0 0 60px ${CORAL}44`,
          transform: `scale(${0.86 + pop * 0.14})`,
        }}
      >
        <div
          style={{
            width: 158,
            height: 158,
            borderRadius: 40,
            backgroundColor: 'rgba(217,119,87,0.16)',
            border: `3px solid ${CORAL}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Starburst size={118} />
        </div>

        <div
          style={{
            fontSize: 82,
            fontWeight: 950,
            textAlign: 'center',
            lineHeight: 1.0,
            letterSpacing: '-0.045em',
          }}
        >
          Top <span style={{ color: AMBER }}>20</span>
          <br />
          <span style={{ color: CORAL }}>Claude Skills</span>
        </div>

        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: '#CBD5E1',
            textAlign: 'center',
          }}
        >
          Fastest-growing skills on GitHub
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 12,
            marginTop: 6,
          }}
        >
          {chips.map((c, idx) => {
            const p = spring({
              frame: Math.max(0, frame - 6 - idx * 4),
              fps,
              config: { damping: 12, stiffness: 200 },
            });
            return (
              <span
                key={c}
                style={{
                  opacity: p,
                  transform: `scale(${0.75 + p * 0.25})`,
                  fontFamily: MONO,
                  fontSize: 24,
                  fontWeight: 900,
                  color: '#F8FAFC',
                  backgroundColor: 'rgba(6,10,18,0.88)',
                  border: `2px solid ${idx % 2 === 0 ? CORAL : '#38BDF8'}88`,
                  padding: '9px 18px',
                  borderRadius: 14,
                }}
              >
                {c}
              </span>
            );
          })}
        </div>
      </div>

      <div
        style={{
          fontSize: 28,
          fontWeight: 900,
          color: '#34D399',
          letterSpacing: '0.02em',
        }}
      >
        ↓ All 20 + GitHub repos in first comment
      </div>
    </div>
  );
};

const BatchScene: React.FC<{
  tierBadge: string;
  tierTitle: string;
  accent: string;
  items: SkillItem[];
}> = ({ tierBadge, tierTitle, accent, items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 6px' }}>
        <div
          style={{
            padding: '10px 24px',
            borderRadius: 999,
            backgroundColor: `${accent}24`,
            border: `2.5px solid ${accent}`,
            color: accent,
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 900,
          }}
        >
          {tierBadge}
        </div>
        <div style={{ fontSize: 32, fontWeight: 950, color: '#F8FAFC', letterSpacing: '-0.02em' }}>
          {tierTitle}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {items.map((item, idx) => {
          const p = spring({
            frame: Math.max(0, frame - idx * 5),
            fps,
            config: { damping: 13, stiffness: 185 },
          });
          return (
            <div
              key={item.rank}
              style={{
                opacity: p,
                transform: `translateX(${(1 - p) * (idx % 2 === 0 ? -60 : 60)}px)`,
                background:
                  'linear-gradient(90deg, rgba(19, 25, 42, 0.96) 0%, rgba(10, 14, 24, 0.96) 100%)',
                border: `2.5px solid ${item.color}99`,
                borderRadius: 24,
                padding: '22px 24px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                boxShadow: `0 18px 44px rgba(0,0,0,0.6), 0 0 26px -8px ${item.color}55`,
              }}
            >
              {/* Rank Pill */}
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: 18,
                  backgroundColor: item.color,
                  color: '#060A12',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: `0 0 22px ${item.color}66`,
                }}
              >
                <span style={{ fontFamily: MONO, fontSize: 13, fontWeight: 900, lineHeight: 1 }}>
                  #
                </span>
                <span style={{ fontFamily: MONO, fontSize: 32, fontWeight: 950, lineHeight: 1 }}>
                  {item.rank}
                </span>
              </div>

              {/* Icon */}
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 16,
                  backgroundColor: `${item.color}20`,
                  border: `1.5px solid ${item.color}77`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 30,
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </div>

              {/* Text */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: MONO,
                    fontSize: 32,
                    fontWeight: 950,
                    color: '#FFFFFF',
                    lineHeight: 1.08,
                    letterSpacing: '-0.02em',
                  }}
                >
                  /{item.name}
                </div>
                <div
                  style={{
                    fontSize: 23,
                    fontWeight: 600,
                    color: '#CBD5E1',
                    marginTop: 5,
                    lineHeight: 1.2,
                  }}
                >
                  {item.desc}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const FullListOutro: React.FC<{ skills: SkillItem[] }> = ({ skills }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 170 } });
  const left = skills.slice(0, 10);
  const right = skills.slice(10, 20);

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
        opacity: pop,
        transform: `scale(${0.92 + pop * 0.08})`,
      }}
    >
      <div
        style={{
          padding: '12px 28px',
          borderRadius: 999,
          backgroundColor: AMBER,
          color: '#060A12',
          fontSize: 24,
          fontWeight: 950,
          letterSpacing: '0.07em',
          boxShadow: '0 0 32px rgba(250,204,21,0.5)',
        }}
      >
        ⏸ PAUSE TO SCREENSHOT ALL 20
      </div>

      <div
        style={{
          width: '100%',
          background: 'linear-gradient(180deg, rgba(18, 24, 38, 0.96) 0%, rgba(9, 12, 20, 0.98) 100%)',
          border: `2.5px solid ${CORAL}`,
          borderRadius: 28,
          padding: '24px 22px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
          boxShadow: `0 24px 64px rgba(0,0,0,0.75), 0 0 40px ${CORAL}33`,
        }}
      >
        {[left, right].map((col, ci) => (
          <div key={ci} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {col.map((s) => (
              <div
                key={s.rank}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 12px',
                  borderRadius: 12,
                  backgroundColor: 'rgba(6,10,18,0.88)',
                  border: `1.5px solid ${s.color}66`,
                }}
              >
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 18,
                    fontWeight: 950,
                    color: '#060A12',
                    backgroundColor: s.color,
                    borderRadius: 7,
                    width: 34,
                    height: 30,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {s.rank}
                </span>
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 19,
                    fontWeight: 800,
                    color: '#F8FAFC',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  /{s.name}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div
        style={{
          padding: '14px 30px',
          borderRadius: 18,
          backgroundColor: 'rgba(52,211,153,0.16)',
          border: '2px solid #34D399',
          color: '#6EE7B7',
          fontSize: 26,
          fontWeight: 900,
          textAlign: 'center',
        }}
      >
        👇 Full list + GitHub links in FIRST COMMENT
      </div>
    </div>
  );
};

const ShortCaptions: React.FC<{ captions: z.infer<typeof CaptionWordSchema>[] }> = ({
  captions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;
  if (!captions || captions.length === 0) return null;

  const WORDS_PER_PAGE = 3;
  const pages: z.infer<typeof CaptionWordSchema>[][] = [];
  for (let i = 0; i < captions.length; i += WORDS_PER_PAGE) {
    pages.push(captions.slice(i, i + WORDS_PER_PAGE));
  }
  const activePage = pages.find((page, idx) => {
    const start = page[0].startMs;
    const nextStart = pages[idx + 1]?.[0]?.startMs ?? page[page.length - 1].endMs + 420;
    return currentMs >= start - 40 && currentMs < nextStart - 20;
  });
  if (!activePage) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 48,
        right: 118,
        bottom: 326,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      {activePage.map((word, idx) => {
        const nextStart = activePage[idx + 1]?.startMs;
        const endBoundary = nextStart !== undefined ? nextStart : word.endMs + 220;
        const isActive = currentMs >= word.startMs && currentMs < endBoundary;
        return (
          <span
            key={`${word.startMs}-${idx}`}
            style={{
              fontFamily: FONT,
              fontSize: 50,
              fontWeight: 950,
              letterSpacing: '-0.025em',
              textTransform: 'uppercase',
              color: isActive ? '#060A12' : '#FFFFFF',
              backgroundColor: isActive ? AMBER : 'rgba(6,10,18,0.88)',
              border: isActive ? '2.5px solid #FEF08A' : '2px solid rgba(148,163,184,0.28)',
              padding: '7px 19px',
              borderRadius: 16,
              transform: isActive ? 'scale(1.08)' : 'scale(1)',
              boxShadow: isActive
                ? '0 0 32px rgba(250,204,21,0.56), 0 12px 26px rgba(0,0,0,0.6)'
                : '0 10px 24px rgba(0,0,0,0.55)',
              lineHeight: 1.08,
            }}
          >
            {word.text.trim()}
          </span>
        );
      })}
    </div>
  );
};

export const ClaudeSkills2027Short: React.FC<ClaudeSkills2027Props> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const totalSec = durationInFrames / fps;
  const progressPct = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: 'clamp',
  });
  const driftX = Math.sin(frame * 0.03) * 40;
  const driftY = Math.cos(frame * 0.025) * 36;
  const gridShift = (frame * 0.65) % 52;

  const defaultScenes = [
    { id: 'hook', startSec: 0, endSec: totalSec * 0.16 },
    { id: 'b1', startSec: totalSec * 0.16, endSec: totalSec * 0.36 },
    { id: 'b2', startSec: totalSec * 0.36, endSec: totalSec * 0.56 },
    { id: 'b3', startSec: totalSec * 0.56, endSec: totalSec * 0.72 },
    { id: 'b4', startSec: totalSec * 0.72, endSec: totalSec * 0.87 },
    { id: 'outro', startSec: totalSec * 0.87, endSec: totalSec },
  ];
  const scenes = props.scenes && props.scenes.length >= 6 ? props.scenes : defaultScenes;

  const renderScene = (id: string) => {
    switch (id) {
      case 'hook':
        return <HookScene />;
      case 'b1':
        return (
          <BatchScene
            tierBadge="#1 – #5"
            tierTitle="Core Powerhouses"
            accent={CORAL}
            items={props.skills.slice(0, 5)}
          />
        );
      case 'b2':
        return (
          <BatchScene
            tierBadge="#6 – #10"
            tierTitle="Speed & Security"
            accent="#34D399"
            items={props.skills.slice(5, 10)}
          />
        );
      case 'b3':
        return (
          <BatchScene
            tierBadge="#11 – #15"
            tierTitle="Design & Reach"
            accent="#A78BFA"
            items={props.skills.slice(10, 15)}
          />
        );
      case 'b4':
        return (
          <BatchScene
            tierBadge="#16 – #20"
            tierTitle="Ship & Polish"
            accent="#38BDF8"
            items={props.skills.slice(15, 20)}
          />
        );
      default:
        return <FullListOutro skills={props.skills} />;
    }
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#060A12',
        fontFamily: FONT,
        color: '#F8FAFC',
        overflow: 'hidden',
      }}
    >
      {/* Dynamic Aurora Orbs */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          top: -220 + driftY,
          left: -180 + driftX,
          background: 'radial-gradient(circle, rgba(217,119,87,0.36) 0%, transparent 65%)',
          filter: 'blur(26px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 860,
          height: 860,
          borderRadius: '50%',
          bottom: -180 - driftY,
          right: -180 - driftX,
          background: 'radial-gradient(circle, rgba(56,189,248,0.28) 0%, transparent 66%)',
          filter: 'blur(30px)',
        }}
      />
      {/* Moving Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -52,
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.065) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          transform: `translateY(${gridShift}px)`,
        }}
      />
      {/* Top Laser Accent */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 5,
          background: `linear-gradient(90deg, transparent, ${CORAL}, ${AMBER}, transparent)`,
        }}
      />

      {/* Top Safe Chrome */}
      <div
        style={{
          position: 'absolute',
          top: 70,
          left: 50,
          right: 50,
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              padding: '7px 22px 7px 8px',
              borderRadius: 999,
              backgroundColor: 'rgba(13,19,32,0.88)',
              border: '2px solid rgba(148,163,184,0.28)',
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '2px solid rgba(255,255,255,0.22)',
                backgroundColor: '#0A1628',
              }}
            >
              <Img
                src={staticFile('logo.png')}
                style={{ width: '112%', height: '112%', objectFit: 'cover' }}
              />
            </div>
            <span style={{ fontSize: 25, fontWeight: 900, color: '#F8FAFC' }}>
              {props.brandHandle || '@Aawadallah'}
            </span>
          </div>

          <div
            style={{
              fontFamily: MONO,
              fontSize: 19,
              fontWeight: 900,
              color: CORAL,
              padding: '9px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(217,119,87,0.16)',
              border: `2px solid ${CORAL}`,
              letterSpacing: '0.05em',
            }}
          >
            CLAUDE SKILLS · 2027
          </div>
        </div>

        <div
          style={{
            width: '100%',
            height: 8,
            borderRadius: 999,
            backgroundColor: 'rgba(148,163,184,0.2)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPct}%`,
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${CORAL}, ${AMBER})`,
              boxShadow: `0 0 18px ${CORAL}`,
            }}
          />
        </div>
      </div>

      {props.audioFile && <Audio src={staticFile(props.audioFile)} volume={1.0} />}
      {props.bgmFile && <Audio src={staticFile(props.bgmFile)} volume={0.28} />}

      {scenes.map((sc, idx) => {
        const from = Math.round(sc.startSec * fps);
        const end =
          idx === scenes.length - 1 ? durationInFrames : Math.round(scenes[idx + 1].startSec * fps);
        const dur = Math.max(12, end - from);
        return (
          <Sequence key={sc.id} from={from} durationInFrames={dur}>
            <SceneWrap durationInFrames={dur} isFirst={idx === 0} isLast={idx === scenes.length - 1}>
              {renderScene(sc.id)}
            </SceneWrap>
          </Sequence>
        );
      })}

      {props.showCaptions !== false && <ShortCaptions captions={props.captions} />}
    </AbsoluteFill>
  );
};
