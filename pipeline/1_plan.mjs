import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnvFile, researchTopic } from './0_research.mjs';
import {
  buildPinnedComment,
  composeYouTubeDescription,
  loadChannelConfig,
} from './lib/channel_config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

loadEnvFile();

const LLM_BASE_URL = (process.env.LLM_BASE_URL || 'http://127.0.0.1:1235/v1').replace(/\/+$/, '');
const LLM_API_KEY = process.env.LLM_API_KEY || 'lm-studio';

const SYSTEM_PROMPT = `You are a YouTube Shorts director for a high-retention Tech & AI productivity channel.
Given a topic, idea, or raw script (plus optional verified web research), output ONLY a single valid JSON object (no markdown fences, no extra text) matching this exact schema:
{
  "slug": "kebab-case-short-name",
  "hookBadge": "3-5 punchy words (e.g. STOP doing this manually)",
  "chaosTitle": "Short title for the slow manual window (matches the topic, e.g. Finder · 40 Manual Clicks)",
  "chaosTag": "Short red status tag (e.g. Wasting 1 hr/week)",
  "messyTabs": ["14 short messy browser/app tab labels matching the topic, max 14 chars each"],
  "rawCsvRows": ["7 short lines showing the painful manual steps for THIS topic"],
  "stepLabel": "Short transition header matching the topic (e.g. Step 1 · Open Terminal)",
  "actionBadge": "2-4 char badge matching the topic (e.g. ZSH, CMD, MCP, AI)",
  "fileName": "Main tool/command/file title matching the topic (e.g. SpannerCG MCP)",
  "actionSubtitle": "Short status line (e.g. Ready to run in 1 second)",
  "promptBanner": "⏸ PAUSE TO SCREENSHOT",
  "promptTitle": "Short title for the 3-step card (matches the voiceover)",
  "promptLines": ["Step/Command 1", "Step/Command 2", "Step/Command 3"],
  "resultTitle": "Clean Output Title",
  "resultBadge": "Done in 8 seconds",
  "resultRows": [
    { "label": "Short Label", "value": "Short crisp result", "status": "alert" },
    { "label": "Short Label", "value": "Short crisp result", "status": "warn" },
    { "label": "Short Label", "value": "Short crisp result", "status": "ok" },
    { "label": "Short Label", "value": "Short crisp result", "status": "ok" }
  ],
  "ctaTitle": "Short 4-6 word punchy closing line",
  "ctaSubtitle": "Subscribe for 1 daily shortcut",
  "voiceoverScript": "30-42 second spoken script (75-105 words). Start immediately with the hook (no 'hey guys'). End cleanly without 'thanks for watching'.",
  "youtube": {
    "title": "Punchy title under 90 chars ending with #shorts",
    "description": "2-line topic-specific description (include the 3 commands/steps if helpful) + 3-4 hashtags strictly matching THIS topic (always include #shorts; never use irrelevant tags)",
    "tags": ["shorts", "4-8 relevant lowercase tags strictly matching THIS video's topic"]
  },
  "durationInSeconds": 35,
  "captions": []
}

CRITICAL ACCURACY RULE: When verified web research is provided, base ALL facts, product descriptions, and commands strictly on that research. Never invent fake commands or guess what an unfamiliar tool does.

PACKAGING-FIRST RULE: Before writing voiceoverScript, lock in a high-curiosity title + hookBadge angle (inspired by any outlier winners provided), then make the first 2-3 seconds of voiceoverScript immediately fulfill that promise with zero filler.`;

function extractJsonObject(text) {
  const cleaned = text
    .replace(/<thought>[\s\S]*?<\/thought>/gi, '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`Model did not return a JSON object. Raw output:\n${text.slice(0, 400)}`);
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function trimTagsToYouTubeLimit(tags, maxChars = 480) {
  const out = [];
  let total = 0;
  for (const t of tags) {
    const addLen = (out.length ? 2 : 0) + t.length;
    if (total + addLen > maxChars) break;
    out.push(t);
    total += addLen;
  }
  return out;
}

function normalizeStoryboard(raw, fallbackIdea, { lang = 'en', style = 'dark', showCaptions } = {}) {
  const channelConfig = loadChannelConfig();
  const slug =
    String(raw.slug || fallbackIdea || 'generated-short')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || (lang === 'ar' ? `arabic-short-${Date.now().toString().slice(-5)}` : 'generated-short');

  const validStatuses = new Set(['ok', 'warn', 'alert']);
  const resultRows =
    Array.isArray(raw.resultRows) && raw.resultRows.length > 0
      ? raw.resultRows.slice(0, 6).map((r) => ({
          label: String(r?.label || 'Result'),
          value: String(r?.value || 'Done'),
          status: validStatuses.has(r?.status) ? r.status : 'ok',
        }))
      : [{ label: 'Result', value: 'Completed automatically', status: 'ok' }];

  const rawTags = Array.isArray(raw.youtube?.tags) ? raw.youtube.tags : [];
  const cleanTags = trimTagsToYouTubeLimit(
    Array.from(
      new Set(
        ['shorts', ...rawTags.map((t) => String(t).replace(/^#/, '').trim().toLowerCase())].filter(
          Boolean
        )
      )
    )
  );

  let title = String(
    raw.youtube?.title || raw.promptTitle || fallbackIdea || 'Daily Tech Shortcut'
  ).trim();
  if (!/#shorts\b/i.test(title)) {
    title = `${title.slice(0, 91)} #shorts`;
  }
  title = title.slice(0, 100);

  const rawDescription = String(raw.youtube?.description || `${title}\n\n#shorts`).trim();
  const description = composeYouTubeDescription({
    hookLine: raw.hookBadge ? `${raw.hookBadge} — ${raw.promptTitle || title}` : '',
    body: rawDescription,
    hashtags: cleanTags.slice(0, 5),
    isShort: true,
    config: channelConfig,
  });

  const normalizedStyle = style === 'neobrutalist' ? 'neobrutalist' : 'dark';
  const defaultShowCaptions = true;

  const normalized = {
    slug,
    lang: lang === 'ar' ? 'ar' : 'en',
    style: normalizedStyle,
    showCaptions: typeof showCaptions === 'boolean' ? showCaptions : defaultShowCaptions,
    brandHandle: process.env.BRAND_HANDLE || channelConfig.brandHandle || '@Aawadallah',
    brandBadge: process.env.BRAND_BADGE || channelConfig.brandBadge || 'A',
    commentKeyword: String(raw.commentKeyword || '').trim() || undefined,
    terminalCommand: String(raw.terminalCommand || '').trim() || undefined,
    hookBadge: String(raw.hookBadge || (lang === 'ar' ? 'توقف عن الطريقة اليدوية' : 'STOP doing this manually')).slice(0, 44),
    chaosTitle: String(raw.chaosTitle || 'The Slow Manual Way').slice(0, 48),
    chaosTag: String(raw.chaosTag || 'Wasting time...').slice(0, 26),
    messyTabs:
      Array.isArray(raw.messyTabs) && raw.messyTabs.length >= 4
        ? raw.messyTabs.slice(0, 14).map(String)
        : [
            'Tab 1', 'Draft_v2', 'Sheet_OLD', 'Slack (14)', 'Notes', 'Copy (2)',
            'CSV', 'Docs', 'Gmail (99+)', 'Report', 'Final_v4', 'Untitled',
          ],
    rawCsvRows:
      Array.isArray(raw.rawCsvRows) && raw.rawCsvRows.length >= 3
        ? raw.rawCsvRows.slice(0, 7).map(String)
        : ['row_01,MANUAL_COPY,SLOW', 'row_02,ERROR_MISSING,CHECK', 'row_03,DUPLICATE,FLAG'],
    stepLabel: String(raw.stepLabel || 'The Smarter Way').slice(0, 36),
    actionBadge: String(raw.actionBadge || 'PRO').slice(0, 5).toUpperCase(),
    fileName: String(raw.fileName || 'Quick Shortcut'),
    actionSubtitle: String(raw.actionSubtitle || 'Ready to run automatically').slice(0, 44),
    promptBanner: String(raw.promptBanner || '⏸ PAUSE TO SCREENSHOT').slice(0, 36),
    promptTitle: String(raw.promptTitle || 'The 3-Step Shortcut'),
    promptLines:
      Array.isArray(raw.promptLines) && raw.promptLines.length > 0
        ? raw.promptLines.slice(0, 4).map(String)
        : ['Step 1: Paste your raw input.', 'Step 2: Apply the shortcut.', 'Step 3: Export clean results.'],
    resultTitle: String(raw.resultTitle || 'Clean Result'),
    resultBadge: String(raw.resultBadge || 'Done in 8 seconds'),
    resultRows,
    ctaTitle: String(raw.ctaTitle || 'Save this for later.'),
    ctaSubtitle: String(raw.ctaSubtitle || 'Subscribe for 1 daily shortcut'),
    voiceoverScript: String(raw.voiceoverScript || '').trim(),
    youtube: {
      title,
      description,
      tags: cleanTags,
      pinnedComment: '',
    },
    durationInSeconds: Number(raw.durationInSeconds) || 35,
    captions: [],
  };
  normalized.youtube.pinnedComment = buildPinnedComment(normalized, channelConfig);
  return normalized;
}

async function resolveLmStudioModel(requestedModel) {
  if (requestedModel) return requestedModel;

  let res;
  try {
    res = await fetch(`${LLM_BASE_URL}/models`, {
      headers: { Authorization: `Bearer ${LLM_API_KEY}` },
    });
  } catch {
    throw new Error(
      `Could not connect to LM Studio at ${LLM_BASE_URL}.\n` +
        'Open LM Studio -> load a model -> Developer tab -> Start Server.'
    );
  }

  if (!res.ok) {
    throw new Error(`LM Studio /models returned HTTP ${res.status}. Make sure a model is loaded.`);
  }

  const body = await res.json();
  const models = Array.isArray(body?.data) ? body.data : [];
  const nonChat = /embed|phonon|whisper|kokoro|tts/i;
  const chatModels = models.filter((m) => !nonChat.test(m.id));
  const chatModel =
    chatModels.find((m) => /gemma[-_ ]?4/i.test(m.id)) ||
    chatModels.find((m) => /glimmer/i.test(m.id)) ||
    chatModels[0] ||
    models[0];

  if (!chatModel?.id) {
    throw new Error('LM Studio server is running, but no chat model is loaded.');
  }

  return chatModel.id;
}

async function callGemini({ userPrompt, model, useGoogleSearch }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Missing GEMINI_API_KEY. Get a key at https://aistudio.google.com/apikey and add GEMINI_API_KEY=... to ~/projects/shorts-pipeline/.env'
    );
  }

  const activeModel = model || process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  console.log(
    `[1/5 Plan] Calling Gemini (${activeModel})${useGoogleSearch ? ' with Google Search Grounding' : ''}...`
  );

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${activeModel}:generateContent?key=${apiKey}`;
  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: { temperature: 0.7 },
  };
  if (useGoogleSearch) {
    body.tools = [{ google_search: {} }];
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  const content = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text)
    .filter(Boolean)
    .join('\n');

  if (!content) {
    throw new Error('Gemini returned an empty response.');
  }
  return content;
}

async function callLmStudio({ userPrompt, model }) {
  const activeModel = await resolveLmStudioModel(model);
  console.log(`[1/5 Plan] Calling LM Studio (${activeModel}) at ${LLM_BASE_URL}...`);

  const response = await fetch(`${LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${LLM_API_KEY}`,
    },
    body: JSON.stringify({
      model: activeModel,
      temperature: 0.7,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`LM Studio request failed (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('LM Studio returned an empty response.');
  }
  return content;
}

export async function planShort({
  idea,
  rawScript,
  outputPath,
  provider = process.env.LLM_PROVIDER || 'lmstudio',
  model = process.env.LM_STUDIO_MODEL || process.env.LLM_MODEL || '',
  search = true,
  lang = process.env.DEFAULT_LANG || 'en',
  style = process.env.DEFAULT_STYLE || 'neobrutalist',
  showCaptions,
}) {
  loadEnvFile();

  const normalizedLang = /^ar/i.test(lang) ? 'ar' : 'en';

  // Auto-detect provider if user passed a Gemini model name directly (e.g. --model gemini-2.5-flash)
  const resolvedProvider =
    /^gemini/i.test(model || '') ? 'gemini' : provider.toLowerCase();

  let researchContext = '';
  if (search && idea && resolvedProvider !== 'gemini') {
    researchContext = await researchTopic(idea);
  }

  const langInstruction =
    normalizedLang === 'ar'
      ? `\n\nLANGUAGE REQUIREMENT: Write ALL user-facing fields (hookBadge, chaosTitle, chaosTag, stepLabel, actionSubtitle, promptBanner, promptTitle, promptLines, resultTitle, resultBadge, resultRows, ctaTitle, ctaSubtitle, voiceoverScript, youtube.title, youtube.description, youtube.tags) in crisp, natural Modern Standard Arabic (العربية الفصحى الحديثة والسلسة). Keep "slug" in English kebab-case (a-z0-9-) and keep CLI commands/product names in English where natural. Keep voiceoverScript around 65-95 Arabic words (30-40 seconds spoken). Include #shorts plus relevant Arabic hashtags.`
      : '';

  const channelConfig = loadChannelConfig();
  const styleBlock =
    Array.isArray(channelConfig.voiceStyleGuide) && channelConfig.voiceStyleGuide.length > 0
      ? `\n\nCHANNEL VOICE & RETENTION RULES:\n${channelConfig.voiceStyleGuide.map((r) => `- ${r}`).join('\n')}`
      : '';

  let userPrompt;
  if (rawScript) {
    userPrompt = `Convert this raw YouTube Short script into the JSON storyboard:${langInstruction}${styleBlock}\n\n${rawScript}`;
  } else if (researchContext) {
    userPrompt =
      `Create a high-retention 35-second YouTube Short JSON storyboard for this idea: "${idea}"${langInstruction}${styleBlock}\n\n` +
      `VERIFIED WEB RESEARCH & SEARCH DEMAND (base all technical facts & commands strictly on this, and align title/tags with real viewer searches):\n${researchContext}`;
  } else {
    userPrompt = `Create a high-retention 35-second YouTube Short JSON storyboard for this idea: "${idea}"${langInstruction}${styleBlock}`;
  }

  const content =
    resolvedProvider === 'gemini'
      ? await callGemini({ userPrompt, model, useGoogleSearch: search })
      : await callLmStudio({ userPrompt, model });

  const parsed = normalizeStoryboard(extractJsonObject(content), idea, {
    lang: normalizedLang,
    style,
    showCaptions,
  });
  if (!parsed.voiceoverScript) {
    throw new Error('Model JSON response was missing voiceoverScript.');
  }

  const finalPath = outputPath || path.join(ROOT, 'data', `${parsed.slug}.json`);
  fs.mkdirSync(path.dirname(finalPath), { recursive: true });
  fs.writeFileSync(finalPath, JSON.stringify(parsed, null, 2));
  console.log(`[1/5 Plan] Saved storyboard JSON -> ${finalPath}`);
  return finalPath;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const get = (flag) => {
    const idx = args.indexOf(flag);
    return idx !== -1 ? args[idx + 1] : undefined;
  };

  const idea = get('--idea');
  const rawScriptPath = get('--raw-script');
  const outputPath = get('--out');
  const provider = get('--provider');
  const model = get('--model');
  const lang = get('--lang');
  const search = !args.includes('--no-search');

  if (!idea && !rawScriptPath) {
    console.error(
      'Usage: node pipeline/1_plan.mjs --idea "Your Short idea" [--lang en|ar] [--provider lmstudio|gemini] [--model <id>] [--no-search]'
    );
    process.exit(1);
  }

  const rawScript = rawScriptPath ? fs.readFileSync(rawScriptPath, 'utf8') : null;
  planShort({ idea, rawScript, outputPath, provider, model, search, lang }).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
