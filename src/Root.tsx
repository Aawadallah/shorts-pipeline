import React from 'react';
import { Composition, Still } from 'remotion';
import defaultInput from '../data/script1_prompt_hack.json';
import { AeroPressRecipeShort } from './compositions/AeroPressRecipeShort';
import {
  AiMoneyPipelinePropsSchema,
  AiMoneyPipelineVideo,
  type AiMoneyPipelineProps,
} from './compositions/AiMoneyPipelineVideo';
import { ClaudeTipsShort } from './compositions/ClaudeTipsShort';
import { ComparisonShort } from './compositions/ComparisonShort';
import { NeoBrutalistShort } from './compositions/NeoBrutalistShort';
import { PromptHackShort } from './compositions/PromptHackShort';
import {
  ThumbnailPropsSchema,
  YouTubeThumbnail,
  type ThumbnailProps,
} from './compositions/YouTubeThumbnail';
import {
  CoffeeShort,
  CoffeeShortPropsSchema,
  type CoffeeShortProps,
} from './compositions/CoffeeShort';
import {
  UltraShort,
  UltraShortPropsSchema,
  type UltraShortProps,
} from './compositions/UltraShort';
import {
  ClaudeSkills2027Short,
  ClaudeSkills2027PropsSchema,
  type ClaudeSkills2027Props,
} from './compositions/ClaudeSkills2027Short';
import { PromptHackPropsSchema, type PromptHackProps } from './types';

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PromptHackShort"
        component={PromptHackShort}
        schema={PromptHackPropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil((defaultInput.durationInSeconds ?? 35) * FPS)}
        defaultProps={defaultInput as PromptHackProps}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(5, props.durationInSeconds || 35);
          return {
            durationInFrames: Math.ceil(seconds * FPS),
          };
        }}
      />
      <Composition
        id="NeoBrutalistShort"
        component={NeoBrutalistShort}
        schema={PromptHackPropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil((defaultInput.durationInSeconds ?? 35) * FPS)}
        defaultProps={{
          ...(defaultInput as PromptHackProps),
          style: 'neobrutalist',
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(5, props.durationInSeconds || 35);
          return {
            durationInFrames: Math.ceil(seconds * FPS),
          };
        }}
      />
      <Composition
        id="ComparisonShort"
        component={ComparisonShort}
        schema={PromptHackPropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil((defaultInput.durationInSeconds ?? 30) * FPS)}
        defaultProps={{
          ...(defaultInput as PromptHackProps),
          style: 'neobrutalist',
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(5, props.durationInSeconds || 30);
          return {
            durationInFrames: Math.ceil(seconds * FPS),
          };
        }}
      />
      <Composition
        id="AeroPressRecipeShort"
        component={AeroPressRecipeShort}
        schema={PromptHackPropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil((defaultInput.durationInSeconds ?? 35) * FPS)}
        defaultProps={{
          ...(defaultInput as PromptHackProps),
          style: 'neobrutalist',
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(5, props.durationInSeconds || 35);
          return {
            durationInFrames: Math.ceil(seconds * FPS),
          };
        }}
      />
      <Composition
        id="ClaudeTipsShort"
        component={ClaudeTipsShort}
        schema={PromptHackPropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil((defaultInput.durationInSeconds ?? 40) * FPS)}
        defaultProps={{
          ...(defaultInput as PromptHackProps),
          style: 'neobrutalist',
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(5, props.durationInSeconds || 40);
          return {
            durationInFrames: Math.ceil(seconds * FPS),
          };
        }}
      />
      <Composition
        id="AiMoneyPipelineVideo"
        component={AiMoneyPipelineVideo}
        schema={AiMoneyPipelinePropsSchema}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={Math.ceil(230.65 * FPS)}
        defaultProps={{
          ...(defaultInput as AiMoneyPipelineProps),
          style: 'neobrutalist',
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const seconds = Math.max(5, props.durationInSeconds || 195);
          return {
            durationInFrames: Math.ceil(seconds * FPS),
          };
        }}
      />
      <Still
        id="YouTubeThumbnail"
        component={YouTubeThumbnail}
        schema={ThumbnailPropsSchema}
        width={1280}
        height={720}
        defaultProps={{
          brandHandle: '@Aawadallah',
        } as ThumbnailProps}
      />
      <Composition
        id="CoffeeShort"
        component={CoffeeShort}
        schema={CoffeeShortPropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil(34 * FPS)}
        defaultProps={{
          slug: 'coffee-short-preview',
          variant: 'high-pour-science',
          lang: 'en',
          style: 'dark',
          showCaptions: true,
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          headerPill: 'COFFEE SCIENCE',
          durationInSeconds: 34,
          captions: [],
          voiceoverScript: '',
          youtube: { title: 'Preview', description: '', tags: [] },
        } as CoffeeShortProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.ceil(Math.max(5, props.durationInSeconds || 34) * FPS),
        })}
      />
      <Composition
        id="UltraShort"
        component={UltraShort}
        schema={UltraShortPropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil(38 * FPS)}
        defaultProps={{
          slug: 'ultra-short-preview',
          variant: 'vs-models',
          lang: 'en',
          style: 'dark',
          showCaptions: true,
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          durationInSeconds: 38,
          captions: [],
          voiceoverScript: '',
          youtube: { title: 'Preview', description: '', tags: [] },
        } as UltraShortProps}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.ceil(Math.max(5, props.durationInSeconds || 38) * FPS),
        })}
      />
      <Composition
        id="ClaudeSkills2027Short"
        component={ClaudeSkills2027Short}
        schema={ClaudeSkills2027PropsSchema}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={Math.ceil(42 * FPS)}
        defaultProps={{
          slug: 'top-20-claude-skills-2027',
          composition: 'ClaudeSkills2027Short',
          channel: 'tech',
          lang: 'en',
          style: 'dark',
          showCaptions: true,
          brandHandle: '@Aawadallah',
          brandBadge: 'A',
          durationInSeconds: 42,
          captions: [],
          skills: [],
          voiceoverScript: '',
          youtube: { title: 'Preview', description: '', tags: [] },
        } as ClaudeSkills2027Props}
        calculateMetadata={({ props }) => ({
          durationInFrames: Math.ceil(Math.max(5, props.durationInSeconds || 42) * FPS),
        })}
      />
    </>
  );
};
