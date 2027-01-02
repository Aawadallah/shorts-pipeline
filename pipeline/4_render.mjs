import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { masterVideo } from './lib/audio_master.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

export function renderShort(inputJsonPath, { style, showCaptions } = {}) {
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const resolvedStyle = style || data.style || process.env.DEFAULT_STYLE || 'dark';
  let mutated = false;

  if (style && data.style !== style) {
    data.style = style;
    mutated = true;
  }
  if (typeof showCaptions === 'boolean' && data.showCaptions !== showCaptions) {
    data.showCaptions = showCaptions;
    mutated = true;
  }
  if (!data.brandHandle) {
    data.brandHandle = process.env.BRAND_HANDLE || '@Aawadallah';
    data.brandBadge = process.env.BRAND_BADGE || 'A';
    mutated = true;
  }
  if (mutated) {
    fs.writeFileSync(inputJsonPath, JSON.stringify(data, null, 2));
  }

  const compositionId =
    data.composition ||
    (resolvedStyle === 'neobrutalist' ? 'NeoBrutalistShort' : 'PromptHackShort');
  const isLongform = compositionId === 'AiMoneyPipelineVideo' || data.format === 'longform';

  const outputDir = path.join(ROOT, 'output');
  fs.mkdirSync(outputDir, { recursive: true });

  const suffix = !isLongform && resolvedStyle === 'neobrutalist' ? '-neo' : '';
  const outMp4 = path.join(outputDir, `${data.slug || 'short'}${suffix}.mp4`);
  const resLabel = isLongform ? '1920x1080 Widescreen' : '1080x1920 Short';
  console.log(
    `[4/5 Render] Rendering ${resLabel} (${compositionId}) via Remotion -> ${outMp4}`
  );

  const remotionBin = path.join(ROOT, 'node_modules', '.bin', 'remotion');
  const renderArgs = [
    'render',
    'src/index.ts',
    compositionId,
    outMp4,
    `--props=${inputJsonPath}`,
    '--codec=h264',
  ];
  if (isLongform) {
    renderArgs.push('--crf=18');
  }
  const result = spawnSync(remotionBin, renderArgs, {
    cwd: ROOT,
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    throw new Error(`Remotion render failed with exit code ${result.status}`);
  }

  // Automatically studio-master audio (sidechain ducking + -14 LUFS + faststart)
  try {
    masterVideo(inputJsonPath, { videoPathOverride: outMp4 });
  } catch (err) {
    console.warn(`[4/5 Render] Mastering skipped: ${err.message}`);
  }

  console.log(`[4/5 Render] Done! Video saved to ${outMp4}`);
  return outMp4;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const styleIdx = args.indexOf('--style');
  const style = styleIdx !== -1 ? args[styleIdx + 1] : undefined;
  const showCaptions = args.includes('--captions')
    ? true
    : args.includes('--no-captions')
      ? false
      : undefined;
  const inputPath = args.find((a, i) => !a.startsWith('--') && i !== styleIdx + 1);

  if (!inputPath) {
    console.error(
      'Usage: node pipeline/4_render.mjs data/script1_prompt_hack.json [--style neobrutalist|dark] [--captions|--no-captions]'
    );
    process.exit(1);
  }
  renderShort(path.resolve(inputPath), { style, showCaptions });
}
