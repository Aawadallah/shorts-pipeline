import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  downloadWhisperModel,
  installWhisperCpp,
} from '@remotion/install-whisper-cpp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WHISPER_DIR = path.join(ROOT, '.whisper.cpp');

async function main() {
  if (!fs.existsSync(path.join(WHISPER_DIR, 'build', 'bin', 'whisper-cli'))) {
    console.log('[Whisper Setup] Installing whisper.cpp (Apple Silicon Metal enabled)...');
    await installWhisperCpp({
      to: WHISPER_DIR,
      version: '1.7.4',
    });
  } else {
    console.log('[Whisper Setup] whisper.cpp already compiled.');
  }

  if (!fs.existsSync(path.join(WHISPER_DIR, 'ggml-base.en.bin'))) {
    console.log('[Whisper Setup] Downloading base.en model (~142 MB) for English...');
    await downloadWhisperModel({
      model: 'base.en',
      folder: WHISPER_DIR,
    });
  }

  if (!fs.existsSync(path.join(WHISPER_DIR, 'ggml-small.bin'))) {
    console.log('[Whisper Setup] Downloading multilingual small model (~466 MB) for Arabic...');
    await downloadWhisperModel({
      model: 'small',
      folder: WHISPER_DIR,
    });
  }

  console.log(`[Whisper Setup] Done! English (base.en) + Arabic (small) ready in ${WHISPER_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
