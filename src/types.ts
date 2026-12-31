import { z } from 'zod';

export const CaptionWordSchema = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
});

export const ResultRowSchema = z.object({
  label: z.string(),
  value: z.string(),
  status: z.enum(['ok', 'warn', 'alert']).default('ok'),
});

export const PromptHackPropsSchema = z.object({
  slug: z.string(),
  lang: z.enum(['en', 'ar']).default('en'),
  style: z.enum(['dark', 'neobrutalist']).default('dark'),
  showCaptions: z.boolean().optional(),
  brandHandle: z.string().default('@Aawadallah'),
  brandBadge: z.string().default('A'),
  commentKeyword: z.string().optional(),
  terminalCommand: z.string().optional(),
  hookBadge: z.string(),
  chaosTitle: z.string().optional(),
  chaosTag: z.string().optional(),
  messyTabs: z.array(z.string()),
  rawCsvRows: z.array(z.string()),
  stepLabel: z.string().optional(),
  actionBadge: z.string().optional(),
  fileName: z.string(),
  actionSubtitle: z.string().optional(),
  promptBanner: z.string().optional(),
  promptTitle: z.string(),
  promptLines: z.array(z.string()),
  resultTitle: z.string(),
  resultBadge: z.string().default('Done in 8.4s'),
  resultRows: z.array(ResultRowSchema),
  ctaTitle: z.string(),
  ctaSubtitle: z.string(),
  voiceoverScript: z.string(),
  youtube: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
  }),
  audioFile: z.string().optional(),
  bgmFile: z.string().optional(),
  durationInSeconds: z.number().default(36),
  captions: z.array(CaptionWordSchema).default([]),
});

export type PromptHackProps = z.infer<typeof PromptHackPropsSchema>;
export type CaptionWord = z.infer<typeof CaptionWordSchema>;
