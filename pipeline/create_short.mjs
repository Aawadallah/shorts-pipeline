import { fileURLToPath } from 'node:url';
import { loadEnvFile } from './0_research.mjs';
import { planShort } from './1_plan.mjs';
import { generateVoice } from './2_voice.mjs';
import { generateCaptions } from './3_captions.mjs';
import { renderShort } from './4_render.mjs';
import { uploadShort } from './5_upload.mjs';

loadEnvFile();

/**
 * End-to-end helper: pass an idea string -> Web Research (Google/GitHub/HN) ->
 * LLM (LM Studio or Gemini) writes script & metadata -> Kokoro generates voiceover ->
 * Whisper.cpp syncs captions -> Remotion renders 1080x1920 MP4 -> YouTube uploads with tags.
 *
 * @param {string} idea - The topic or idea for the YouTube Short.
 * @param {object} [options]
 * @param {'private'|'unlisted'|'public'} [options.privacy='private']
 * @param {boolean} [options.upload=true]
 * @param {'lmstudio'|'gemini'} [options.provider]
 * @param {string} [options.model] - e.g. 'gemma-4-26b-a4b-qat', 'meta/muse-glimmer-1.5', or 'gemini-2.5-flash'
 * @param {string} [options.voice] - Kokoro voice override (default: am_adam)
 * @param {boolean} [options.search=true] - Ground script with live web search before generating
 */
export async function createAndUploadShort(idea, options = {}) {
  if (!idea || !idea.trim()) {
    throw new Error('Please provide an idea string.');
  }

  const {
    privacy = 'private',
    upload = true,
    provider = process.env.LLM_PROVIDER || 'lmstudio',
    model = process.env.LM_STUDIO_MODEL || process.env.LLM_MODEL || '',
    voice,
    lang = process.env.DEFAULT_LANG || 'en',
    style = process.env.DEFAULT_STYLE || 'neobrutalist',
    showCaptions,
    search = true,
  } = options;

  console.log(
    `\n🚀 Starting full Short pipeline (${lang.toUpperCase()} · ${style}) for idea:\n   "${idea.trim()}"\n`
  );

  // 1. Research + plan script, visual scenes, title, description & tags
  const jsonPath = await planShort({
    idea: idea.trim(),
    provider,
    model,
    search,
    lang,
    style,
    showCaptions,
  });

  // 2. Synthesize voiceover (Kokoro for EN, Gemini/Edge Neural for AR)
  await generateVoice(jsonPath, { voice });

  // 3. Transcribe exact word-level captions via local whisper.cpp (Metal)
  await generateCaptions(jsonPath);

  // 4. Render 1080x1920 30fps MP4 via Remotion
  const mp4Path = renderShort(jsonPath, { style, showCaptions });

  // 5. Upload to YouTube with title, description & tags
  let uploadResult = null;
  if (upload) {
    uploadResult = await uploadShort(jsonPath, { privacy });
  }

  console.log('\n✅ Pipeline complete!');
  return { jsonPath, mp4Path, uploadResult };
}

// CLI entrypoint:
//   npm run short -- "Save Tokens use SpannerCG"
//   npm run short -- "Save Tokens use SpannerCG" --provider gemini
//   npm run short -- "Save Tokens use SpannerCG" --model gemini-2.5-pro
//   npm run short -- "Save Tokens use SpannerCG" --model qwen/qwen4-35b-a3b --no-upload
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const getFlag = (flag) => {
    const idx = args.indexOf(flag);
    return idx !== -1 ? args[idx + 1] : undefined;
  };

  const flagValues = new Set(
    [
      getFlag('--provider'),
      getFlag('--model'),
      getFlag('--voice'),
      getFlag('--lang'),
      getFlag('--style'),
    ].filter(Boolean)
  );
  const ideaParts = args.filter((a) => !a.startsWith('--') && !flagValues.has(a));
  const idea = ideaParts.join(' ').trim();

  if (!idea) {
    console.error(
      'Usage: npm run short -- "Your idea" [--style neobrutalist|dark] [--lang en|ar] [--provider lmstudio|gemini] [--model <id>] [--captions] [--no-upload] [--public|--unlisted]'
    );
    process.exit(1);
  }

  const privacy = args.includes('--public')
    ? 'public'
    : args.includes('--unlisted')
      ? 'unlisted'
      : 'private';

  const showCaptions = args.includes('--captions')
    ? true
    : args.includes('--no-captions')
      ? false
      : undefined;

  createAndUploadShort(idea, {
    privacy,
    upload: !args.includes('--no-upload'),
    provider: getFlag('--provider'),
    model: getFlag('--model'),
    voice: getFlag('--voice'),
    lang: getFlag('--lang'),
    style: getFlag('--style'),
    showCaptions,
    search: !args.includes('--no-search'),
  }).catch((err) => {
    console.error('\n❌ Pipeline failed:', err.message);
    process.exit(1);
  });
}
