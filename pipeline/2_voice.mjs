import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { KokoroTTS } from 'kokoro-js';
import { loadEnvFile } from './0_research.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

loadEnvFile();

const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const DEFAULT_EN_VOICE = 'am_adam';
const DEFAULT_AR_EDGE_VOICE = 'ar-SA-HamedNeural';
const DEFAULT_AR_GEMINI_VOICE = 'Charon';

function getWavDurationSeconds(wavPath) {
  const buf = fs.readFileSync(wavPath);
  const byteRate = buf.readUInt32LE(28);
  const dataIdx = buf.indexOf(Buffer.from('data'));
  if (dataIdx === -1 || byteRate === 0) {
    throw new Error('Could not parse WAV header duration.');
  }
  const dataSize = buf.readUInt32LE(dataIdx + 4);
  return dataSize / byteRate;
}

function wrapPcmAsWav(pcmBuffer, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const header = Buffer.alloc(44);
  const byteRate = (sampleRate * channels * bitsPerSample) / 8;
  const blockAlign = (channels * bitsPerSample) / 8;

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function float32ToPcm16Buffer(floatArray) {
  const buf = Buffer.alloc(floatArray.length * 2);
  for (let i = 0; i < floatArray.length; i++) {
    const s = Math.max(-1, Math.min(1, floatArray[i]));
    buf.writeInt16LE(s < 0 ? s * 0x8000 : s * 0x7fff, i * 2);
  }
  return buf;
}

/**
 * Split text into short sentence chunks so Kokoro-82M never truncates long scripts
 * due to its single-pass token limit (~24s max per call).
 */
function splitIntoChunks(script, maxWordsPerChunk = 22) {
  const sentences = script
    .replace(/([.!?]+)\s+/g, '$1\n')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  let current = '';

  for (const s of sentences) {
    const combined = current ? `${current} ${s}` : s;
    if (current && combined.split(/\s+/).length > maxWordsPerChunk) {
      chunks.push(current);
      current = s;
    } else {
      current = combined;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function synthesizeArabicWithGemini(script, audioOutPath, voiceName) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return false;

  const ttsModel = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
  const voice = voiceName || process.env.GEMINI_TTS_VOICE || DEFAULT_AR_GEMINI_VOICE;
  console.log(`[2/5 Voice] Synthesizing Modern Standard Arabic via Gemini TTS (${voice})...`);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${ttsModel}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `Read the following YouTube Short script in clear, energetic, fast-paced Modern Standard Arabic (العربية الفصحى):\n\n${script}`,
            },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.warn(`[2/5 Voice] Gemini TTS unavailable (${res.status}): ${errText.slice(0, 160)}`);
    return false;
  }

  const data = await res.json();
  const inlineData = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inlineData?.data) return false;

  const rawBuf = Buffer.from(inlineData.data, 'base64');
  const wavBuf =
    rawBuf.subarray(0, 4).toString('ascii') === 'RIFF'
      ? rawBuf
      : wrapPcmAsWav(rawBuf, 24000, 1, 16);

  fs.writeFileSync(audioOutPath, wavBuf);
  return true;
}

async function synthesizeArabicWithEdge(script, audioOutPath, voiceName) {
  const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');
  const voice = voiceName || process.env.ARABIC_VOICE || DEFAULT_AR_EDGE_VOICE;
  console.log(`[2/5 Voice] Synthesizing Modern Standard Arabic via Edge Neural TTS (${voice})...`);

  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

  const tmpMp3 = audioOutPath.replace(/\.wav$/i, '.tmp.mp3');
  const { audioStream } = tts.toStream(script, { rate: '+6%' });

  await new Promise((resolve, reject) => {
    const out = fs.createWriteStream(tmpMp3);
    audioStream.pipe(out);
    out.on('finish', resolve);
    out.on('error', reject);
    audioStream.on('error', reject);
  });

  if (process.platform === 'darwin') {
    execFileSync(
      'afconvert',
      ['-f', 'WAVE', '-d', 'LEI16@24000', '-c', '1', tmpMp3, audioOutPath],
      { stdio: 'pipe' }
    );
  } else {
    execFileSync('ffmpeg', ['-y', '-i', tmpMp3, '-ar', '24000', '-ac', '1', audioOutPath], {
      stdio: 'pipe',
    });
  }
  fs.rmSync(tmpMp3, { force: true });
}

export async function generateVoice(inputJsonPath, { voice } = {}) {
  loadEnvFile();
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const script = data.voiceoverScript?.trim();
  if (!script) {
    throw new Error(`Missing voiceoverScript in ${inputJsonPath}`);
  }

  const publicDir = path.join(ROOT, 'public');
  fs.mkdirSync(publicDir, { recursive: true });

  const audioFileName = `${data.slug || 'voice'}.wav`;
  const audioOutPath = path.join(publicDir, audioFileName);

  if (data.lang === 'ar') {
    const usedGemini =
      !voice?.startsWith('ar-') && (await synthesizeArabicWithGemini(script, audioOutPath, voice));
    if (!usedGemini) {
      await synthesizeArabicWithEdge(script, audioOutPath, voice?.startsWith('ar-') ? voice : undefined);
    }
  } else {
    const selectedVoice = voice || process.env.KOKORO_VOICE || DEFAULT_EN_VOICE;
    console.log(`[2/5 Voice] Loading Kokoro-82M locally (voice: ${selectedVoice})...`);
    const tts = await KokoroTTS.from_pretrained(MODEL_ID, {
      dtype: 'q8',
      device: 'cpu',
    });

    const chunks = splitIntoChunks(script, 22);
    console.log(
      `[2/5 Voice] Synthesizing ${script.split(/\s+/).length} words in ${chunks.length} chunk(s)...`
    );

    const sampleRate = 24000;
    const pauseSamples = Math.round(sampleRate * 0.16);
    const pauseBuf = Buffer.alloc(pauseSamples * 2); // 16-bit silence between sentences
    const pcmParts = [];

    for (let i = 0; i < chunks.length; i++) {
      const audio = await tts.generate(chunks[i], {
        voice: selectedVoice,
        speed: 1.06,
      });
      pcmParts.push(float32ToPcm16Buffer(audio.audio));
      if (i < chunks.length - 1) {
        pcmParts.push(pauseBuf);
      }
    }

    const fullWav = wrapPcmAsWav(Buffer.concat(pcmParts), sampleRate, 1, 16);
    fs.writeFileSync(audioOutPath, fullWav);
  }

  const durationInSeconds = Number((getWavDurationSeconds(audioOutPath) + 0.4).toFixed(2));
  data.audioFile = audioFileName;
  data.durationInSeconds = durationInSeconds;

  fs.writeFileSync(inputJsonPath, JSON.stringify(data, null, 2));
  console.log(
    `[2/5 Voice] Saved ${audioOutPath} (${durationInSeconds}s) and updated ${inputJsonPath}`
  );
  return { audioOutPath, durationInSeconds };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: node pipeline/2_voice.mjs data/script1_prompt_hack.json');
    process.exit(1);
  }
  generateVoice(path.resolve(inputPath)).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
