import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { toCaptions, transcribe } from '@remotion/install-whisper-cpp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WHISPER_DIR = path.join(ROOT, '.whisper.cpp');

/**
 * Fallback proportional word alignment when whisper.cpp model is not installed yet.
 * Works for both English and Arabic (Unicode letter-aware).
 */
function buildEstimatedCaptions(script, totalSeconds) {
  const tokens = script.trim().split(/\s+/).filter(Boolean);
  const weights = tokens.map((word) => {
    const clean = word.replace(/[^\p{L}\p{N}]/gu, '');
    let weight = Math.max(2, clean.length);
    if (/[.!?؟]$/.test(word)) weight += 5;
    else if (/[,،;:]$/.test(word)) weight += 2.5;
    return weight;
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const usableMs = Math.max(1000, (totalSeconds - 0.35) * 1000);

  let cursorMs = 50;
  return tokens.map((text, idx) => {
    const dur = (weights[idx] / totalWeight) * usableMs;
    const startMs = Math.round(cursorMs);
    const endMs = Math.round(cursorMs + dur);
    cursorMs += dur;
    return { text, startMs, endMs };
  });
}

function convertTo16kMonoWav(inputWav, outputWav) {
  if (process.platform === 'darwin') {
    execFileSync(
      'afconvert',
      ['-f', 'WAVE', '-d', 'LEI16@16000', '-c', '1', inputWav, outputWav],
      { stdio: 'pipe' }
    );
    return;
  }
  execFileSync(
    'ffmpeg',
    ['-y', '-i', inputWav, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', outputWav],
    { stdio: 'pipe' }
  );
}

export async function generateCaptions(inputJsonPath) {
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const isArabic = data.lang === 'ar';
  const audioPath = path.join(ROOT, 'public', data.audioFile || `${data.slug}.wav`);

  const whisperModel = isArabic ? 'small' : 'base.en';
  const whisperModelPath = path.join(WHISPER_DIR, `ggml-${whisperModel}.bin`);
  const hasWhisper = fs.existsSync(whisperModelPath);

  let captions;

  if (hasWhisper && fs.existsSync(audioPath)) {
    console.log(
      `[3/5 Captions] Running local whisper.cpp (model: ${whisperModel}, lang: ${isArabic ? 'ar' : 'en'})...`
    );
    const wav16kPath = path.join(ROOT, 'public', `${data.slug}_16k.wav`);

    convertTo16kMonoWav(audioPath, wav16kPath);

    const whisperOutput = await transcribe({
      inputPath: wav16kPath,
      whisperPath: WHISPER_DIR,
      whisperCppVersion: '1.7.4',
      model: whisperModel,
      language: isArabic ? 'ar' : 'en',
      tokenLevelTimestamps: true,
    });

    const { captions: rawCaptions } = toCaptions({ whisperCppOutput: whisperOutput });

    // Merge Whisper BPE subword tokens (tokens without a leading space belong to the previous word)
    const merged = [];
    for (const c of rawCaptions) {
      if (!c.text || !c.text.trim()) continue;
      const startsNewWord = /^\s/.test(c.text) || merged.length === 0;
      const piece = c.text.trim();
      if (startsNewWord && !/^[.,،!?;؟:'")\]}]/.test(piece)) {
        merged.push({
          text: piece,
          startMs: c.startMs,
          endMs: c.endMs,
        });
      } else {
        const prev = merged[merged.length - 1];
        prev.text += piece;
        prev.endMs = Math.max(prev.endMs, c.endMs);
      }
    }
    captions = merged;

    fs.rmSync(wav16kPath, { force: true });
    console.log(`[3/5 Captions] Generated ${captions.length} merged Whisper word timestamps.`);
  } else {
    console.log(
      `[3/5 Captions] Whisper model "${whisperModel}" not installed yet — using smart proportional word timing (run \`npm run setup:whisper\` for exact sync).`
    );
    captions = buildEstimatedCaptions(data.voiceoverScript, data.durationInSeconds || 34);
  }

  data.captions = captions;
  fs.writeFileSync(inputJsonPath, JSON.stringify(data, null, 2));
  return captions;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: node pipeline/3_captions.mjs data/script1_prompt_hack.json');
    process.exit(1);
  }
  generateCaptions(path.resolve(inputPath)).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
