import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { BrowserChaos } from '../components/BrowserChaos';
import { Captions } from '../components/Captions';
import { OutroCard } from '../components/OutroCard';
import { PromptFreezeCard } from '../components/PromptFreezeCard';
import { ResultTable } from '../components/ResultTable';
import { UploadScene } from '../components/UploadScene';
import type { PromptHackProps } from '../types';

export const PromptHackShort: React.FC<PromptHackProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const isRtl = props.lang === 'ar';

  // Proportional scene beats aligned to Shorts pacing
  const hookEnd = Math.round(durationInFrames * 0.14); // 0–14%: Hook & chaos
  const uploadEnd = Math.round(durationInFrames * 0.24); // 14–24%: Quick transition
  const promptEnd = Math.round(durationInFrames * 0.70); // 24–70%: 3-step commands/prompt stay visible
  const resultEnd = Math.round(durationInFrames * 0.88); // 70–88%: Clean results

  return (
    <AbsoluteFill style={{ backgroundColor: '#070B14' }}>
      {/* Scene 1: Hook — Slow Manual Workflow */}
      <Sequence from={0} durationInFrames={hookEnd}>
        <BrowserChaos
          hookBadge={props.hookBadge}
          chaosTitle={props.chaosTitle}
          chaosTag={props.chaosTag}
          messyTabs={props.messyTabs}
          rawCsvRows={props.rawCsvRows}
          isRtl={isRtl}
        />
      </Sequence>

      {/* Scene 2: Setup — Smash-cut to the Tool / Shortcut */}
      <Sequence from={hookEnd} durationInFrames={uploadEnd - hookEnd}>
        <UploadScene
          fileName={props.fileName}
          stepLabel={props.stepLabel}
          actionBadge={props.actionBadge}
          actionSubtitle={props.actionSubtitle}
          isRtl={isRtl}
        />
      </Sequence>

      {/* Scene 3: Payoff Part 1 — 3-Step Freeze Frame */}
      <Sequence from={uploadEnd} durationInFrames={promptEnd - uploadEnd}>
        <PromptFreezeCard
          promptBanner={props.promptBanner}
          promptTitle={props.promptTitle}
          promptLines={props.promptLines}
          isRtl={isRtl}
        />
      </Sequence>

      {/* Scene 4: Payoff Part 2 — Clean Executive Report */}
      <Sequence from={promptEnd} durationInFrames={resultEnd - promptEnd}>
        <ResultTable
          resultTitle={props.resultTitle}
          resultBadge={props.resultBadge}
          resultRows={props.resultRows}
          isRtl={isRtl}
        />
      </Sequence>

      {/* Scene 5: Punchy Loop / CTA */}
      <Sequence from={resultEnd} durationInFrames={durationInFrames - resultEnd}>
        <OutroCard
          ctaTitle={props.ctaTitle}
          ctaSubtitle={props.ctaSubtitle}
          isRtl={isRtl}
        />
      </Sequence>

      {/* Word-by-word Middle-Third Captions */}
      <Captions captions={props.captions} isRtl={isRtl} />

      {/* Generated Voiceover Audio */}
      {props.audioFile ? <Audio src={staticFile(props.audioFile)} volume={1.0} /> : null}

      {/* Optional Low-Volume Background Music (~ -25 dB) */}
      {props.bgmFile ? <Audio src={staticFile(props.bgmFile)} volume={0.06} /> : null}
    </AbsoluteFill>
  );
};
