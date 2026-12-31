import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { NeoCanvas, NeoTopHeader } from '../components/neobrutalist/NeoCanvas';
import { NeoChecklistCard } from '../components/neobrutalist/NeoChecklistCard';
import { NeoCommentCTA } from '../components/neobrutalist/NeoCommentCTA';
import { NeoHookGrid } from '../components/neobrutalist/NeoHookGrid';
import { NeoOutro } from '../components/neobrutalist/NeoOutro';
import { NeoTerminalDemo } from '../components/neobrutalist/NeoTerminalDemo';
import type { PromptHackProps } from '../types';

export const NeoBrutalistShort: React.FC<PromptHackProps> = (props) => {
  const { durationInFrames } = useVideoConfig();
  const isRtl = props.lang === 'ar';
  const brandHandle = props.brandHandle || '@Aawadallah';
  const brandBadge = props.brandBadge || 'A';

  // 5 snappy alternating scenes matching the Neo-Brutalist reference pacing
  const s1End = Math.round(durationInFrames * 0.20); // 0–20%: Cream Hook Grid
  const s2End = Math.round(durationInFrames * 0.50); // 20–50%: Teal Terminal Demo
  const s3End = Math.round(durationInFrames * 0.78); // 50–78%: Cream Checklist Card
  const s4End = Math.round(durationInFrames * 0.91); // 78–91%: Sky-Blue Comment CTA

  const terminalCommand =
    props.terminalCommand ||
    props.promptLines[0] ||
    `npx ${props.slug}`;

  const commentKeyword =
    props.commentKeyword ||
    props.fileName.split(/[.\s/]/)[0] ||
    'Link';

  return (
    <AbsoluteFill style={{ backgroundColor: '#F4EFE6' }}>
      {/* Scene 1: Cream Hook Grid */}
      <Sequence from={0} durationInFrames={s1End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <NeoHookGrid
            hookBadge={props.hookBadge}
            searchQuery={props.chaosTitle || props.fileName}
            items={props.messyTabs}
            isRtl={isRtl}
          />
        </NeoCanvas>
      </Sequence>

      {/* Scene 2: Muted Teal Terminal Demo */}
      <Sequence from={s1End} durationInFrames={s2End - s1End}>
        <NeoCanvas theme="teal" isRtl={isRtl}>
          <NeoTerminalDemo
            stepLabel={props.stepLabel || (isRtl ? 'الطريقة الأذكى' : 'The Smarter Way')}
            fileName={props.fileName}
            actionSubtitle={props.actionSubtitle || props.promptTitle}
            terminalCommand={terminalCommand}
            actionBadge={props.actionBadge || 'CLI'}
            isRtl={isRtl}
          />
        </NeoCanvas>
      </Sequence>

      {/* Scene 3: Cream Checklist & Key Results Card */}
      <Sequence from={s2End} durationInFrames={s3End - s2End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <NeoChecklistCard
            badgeText={props.resultBadge || props.promptTitle}
            cardTitle={props.promptTitle}
            promptLines={props.promptLines}
            resultRows={props.resultRows}
            isRtl={isRtl}
          />
        </NeoCanvas>
      </Sequence>

      {/* Scene 4: Sky-Blue Comment CTA */}
      <Sequence from={s3End} durationInFrames={s4End - s3End}>
        <NeoCanvas theme="sky" isRtl={isRtl}>
          <NeoCommentCTA
            keyword={commentKeyword}
            ctaTitle={props.ctaTitle}
            brandBadge={brandBadge}
            isRtl={isRtl}
          />
        </NeoCanvas>
      </Sequence>

      {/* Scene 5: Cream Brand Outro */}
      <Sequence from={s4End} durationInFrames={durationInFrames - s4End}>
        <NeoCanvas theme="cream" isRtl={isRtl}>
          <NeoOutro
            brandHandle={brandHandle}
            brandBadge={brandBadge}
            isRtl={isRtl}
          />
        </NeoCanvas>
      </Sequence>

      {/* Persistent Top Brand Header + Progress Bar */}
      <NeoTopHeader brandHandle={brandHandle} brandBadge={brandBadge} />

      {/* Captions are OFF by default in Neo-Brutalist style (matches reference Short), toggleable via showCaptions */}
      {props.showCaptions ? <Captions captions={props.captions} isRtl={isRtl} /> : null}

      {/* Generated Voiceover Audio */}
      {props.audioFile ? <Audio src={staticFile(props.audioFile)} volume={1.0} /> : null}

      {/* Optional Low-Volume Background Music (~ -25 dB) */}
      {props.bgmFile ? <Audio src={staticFile(props.bgmFile)} volume={0.06} /> : null}
    </AbsoluteFill>
  );
};
