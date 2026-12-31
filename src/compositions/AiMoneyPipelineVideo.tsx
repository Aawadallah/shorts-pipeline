import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  ArchitectureScene,
  HookScene,
  MonetizeScene,
  PlanScene,
} from '../components/longform/LongformScenesA';
import {
  AudioScene,
  OutroScene,
  RenderScene,
  UploadScene,
} from '../components/longform/LongformScenesB';
import {
  DEFAULT_CHAPTER_PALETTES,
  LandscapeCaptions,
  StudioBackground,
  StudioTopBar,
  type ChapterMeta,
} from '../components/longform/StudioStage';
import { z } from 'zod';
import { PromptHackPropsSchema } from '../types';

export const LongformChapterSchema = z.object({
  id: z.string(),
  label: z.string(),
  shortLabel: z.string(),
  startSec: z.number(),
  endSec: z.number(),
});

export const AiMoneyPipelinePropsSchema = PromptHackPropsSchema.extend({
  chapters: z.array(LongformChapterSchema).optional(),
});

export type LongformChapterProp = z.infer<typeof LongformChapterSchema>;
export type AiMoneyPipelineProps = z.infer<typeof AiMoneyPipelinePropsSchema>;

const DEFAULT_CHAPTERS: LongformChapterProp[] = [
  { id: 'hook', label: 'Hook', shortLabel: 'Intro', startSec: 0, endSec: 18 },
  { id: 'monetize', label: '4 Ways to Earn', shortLabel: 'Income', startSec: 18, endSec: 52 },
  { id: 'architecture', label: 'Pipeline Map', shortLabel: 'Map', startSec: 52, endSec: 76 },
  { id: 'plan', label: 'Research & JSON', shortLabel: 'Plan', startSec: 76, endSec: 101 },
  { id: 'audio', label: 'Voice & Captions', shortLabel: 'Audio', startSec: 101, endSec: 129 },
  { id: 'render', label: 'Remotion Render', shortLabel: 'Render', startSec: 129, endSec: 155 },
  { id: 'upload', label: 'YouTube API Gate', shortLabel: 'Upload', startSec: 155, endSec: 179 },
  { id: 'outro', label: 'Action Plan', shortLabel: 'Start', startSec: 179, endSec: 200 },
];

const SceneTransitionWrapper: React.FC<{
  durationInFrames: number;
  isFirst: boolean;
  isLast: boolean;
  children: React.ReactNode;
}> = ({ durationInFrames, isFirst, isLast, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeOut = isLast
    ? 1
    : interpolate(frame, [Math.max(1, durationInFrames - 12), durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const driftScale = interpolate(frame, [0, Math.max(1, durationInFrames)], [1.0, 1.018], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(fadeIn, fadeOut),
        transform: `scale(${driftScale})`,
        paddingTop: 94,
        paddingBottom: 98,
        paddingLeft: 64,
        paddingRight: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const AiMoneyPipelineVideo: React.FC<AiMoneyPipelineProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentSec = frame / fps;
  const totalSec = durationInFrames / fps;

  const rawChapters =
    props.chapters && props.chapters.length === 8 ? props.chapters : DEFAULT_CHAPTERS;

  const chapters: ChapterMeta[] = rawChapters.map((ch, idx) => ({
    ...ch,
    endSec: idx === rawChapters.length - 1 ? totalSec : rawChapters[idx + 1].startSec,
    ...DEFAULT_CHAPTER_PALETTES[idx % DEFAULT_CHAPTER_PALETTES.length],
  }));

  let activeIdx = chapters.findIndex(
    (ch) => currentSec >= ch.startSec && currentSec < ch.endSec
  );
  if (activeIdx === -1) activeIdx = currentSec >= totalSec - 0.1 ? chapters.length - 1 : 0;
  const activeChapter = chapters[activeIdx];

  const renderScene = (id: string, durFrames: number) => {
    switch (id) {
      case 'hook':
        return <HookScene durationInFrames={durFrames} />;
      case 'monetize':
        return <MonetizeScene durationInFrames={durFrames} />;
      case 'architecture':
        return <ArchitectureScene durationInFrames={durFrames} />;
      case 'plan':
        return <PlanScene durationInFrames={durFrames} />;
      case 'audio':
        return <AudioScene durationInFrames={durFrames} />;
      case 'render':
        return <RenderScene durationInFrames={durFrames} />;
      case 'upload':
        return <UploadScene durationInFrames={durFrames} />;
      case 'outro':
      default:
        return <OutroScene durationInFrames={durFrames} />;
    }
  };

  return (
    <StudioBackground
      orb1={activeChapter.orb1}
      orb2={activeChapter.orb2}
      accent={activeChapter.accent}
    >
      {/* Audio Tracks */}
      {props.audioFile && (
        <Audio src={staticFile(props.audioFile)} volume={1.0} />
      )}
      {props.bgmFile && (
        <Audio src={staticFile(props.bgmFile)} volume={0.30} />
      )}

      {/* Persistent Studio Top Chrome */}
      <StudioTopBar
        brandHandle={props.brandHandle || '@Aawadallah'}
        chapters={chapters}
        activeChapterIdx={activeIdx}
      />

      {/* Chapter Sequences */}
      {chapters.map((ch, idx) => {
        const from = Math.round(ch.startSec * fps);
        const end = idx === chapters.length - 1 ? durationInFrames : Math.round(ch.endSec * fps);
        const dur = Math.max(15, end - from);
        return (
          <Sequence key={ch.id} from={from} durationInFrames={dur}>
            <SceneTransitionWrapper
              durationInFrames={dur}
              isFirst={idx === 0}
              isLast={idx === chapters.length - 1}
            >
              {renderScene(ch.id, dur)}
            </SceneTransitionWrapper>
          </Sequence>
        );
      })}

      {/* Word-Synced Landscape Captions */}
      {props.showCaptions !== false && (
        <LandscapeCaptions captions={props.captions} accent="#FACC15" />
      )}
    </StudioBackground>
  );
};
