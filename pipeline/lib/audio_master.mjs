import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function resolveFfmpeg() {
  for (const bin of ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', 'ffmpeg']) {
    const chk = spawnSync(bin, ['-version'], { encoding: 'utf8' });
    if (chk.status === 0) return bin;
  }
  return null;
}

function resolveVideoPath(data) {
  const slug = data.slug || 'short';
  const isLongform = data.composition === 'AiMoneyPipelineVideo' || data.format === 'longform';
  const candidates = isLongform
    ? [path.join(ROOT, 'output', `${slug}.mp4`)]
    : [
        path.join(ROOT, 'output', `${slug}${data.style === 'neobrutalist' ? '-neo' : ''}.mp4`),
        path.join(ROOT, 'output', `${slug}.mp4`),
      ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

function parseLoudnormStats(stderrText) {
  const m = stderrText.match(/\{[\s\S]*"input_i"[\s\S]*?\}/);
  if (!m) return null;
  try {
    return JSON.parse(m[0]);
  } catch {
    return null;
  }
}

/**
 * Broadcast-grade audio mastering via FFmpeg:
 *  - High-pass filter (75Hz) + gentle voice leveling compressor
 *  - Sidechain ducking (BGM smoothly dips whenever voiceover speaks)
 *  - 2-pass EBU R128 loudness normalization to YouTube target: -14 LUFS / -1.0 dBTP
 *  - Zero video re-encoding (-c:v copy) + -movflags +faststart for instant streaming
 */
export function masterVideo(
  inputJsonPath,
  { targetLufs = -14, targetTp = -1.0, bgmGain = 0.24, videoPathOverride } = {}
) {
  const ffmpeg = resolveFfmpeg();
  if (!ffmpeg) {
    console.warn('[Master] System ffmpeg not found — skipping loudness mastering.');
    return null;
  }

  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const mp4Path = videoPathOverride || resolveVideoPath(data);
  if (!fs.existsSync(mp4Path)) {
    throw new Error(`Rendered video not found at ${mp4Path}.`);
  }

  const voicePath = data.audioFile ? path.join(ROOT, 'public', data.audioFile) : null;
  const bgmPath = data.bgmFile ? path.join(ROOT, 'public', data.bgmFile) : null;
  const hasSeparateStems =
    voicePath && bgmPath && fs.existsSync(voicePath) && fs.existsSync(bgmPath);

  const tmpMixWav = path.join(ROOT, 'output', `.${data.slug || 'tmp'}-premaster.wav`);
  const tmpOutMp4 = path.join(ROOT, 'output', `.${data.slug || 'tmp'}-mastered.mp4`);

  try {
    if (hasSeparateStems) {
      console.log(
        `[Master] Mixing voice + ducked BGM (sidechaincompress) -> ${path.basename(mp4Path)}...`
      );
      const filter = [
        `[0:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=75,acompressor=threshold=-20dB:ratio=2.8:attack=12:release=140:makeup=2dB,asplit=2[vo_sc][vo_main]`,
        `[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${bgmGain}[bgm_raw]`,
        `[bgm_raw][vo_sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=320[bgm_duck]`,
        `[vo_main][bgm_duck]amix=inputs=2:duration=longest:dropout_transition=2:normalize=0[mix]`,
      ].join(';');

      execFileSync(
        ffmpeg,
        [
          '-y', '-hide_banner', '-loglevel', 'error',
          '-i', voicePath,
          '-i', bgmPath,
          '-filter_complex', filter,
          '-map', '[mix]',
          '-t', String(Number(data.durationInSeconds || 300) + 0.1),
          '-c:a', 'pcm_s24le',
          tmpMixWav,
        ],
        { stdio: 'pipe' }
      );
    } else {
      console.log(`[Master] Extracting existing audio stream for mastering...`);
      execFileSync(
        ffmpeg,
        [
          '-y', '-hide_banner', '-loglevel', 'error',
          '-i', mp4Path,
          '-vn', '-ar', '48000', '-ac', '2',
          '-c:a', 'pcm_s24le',
          tmpMixWav,
        ],
        { stdio: 'pipe' }
      );
    }

    // Pass 1: Measure exact EBU R128 loudness stats
    const p1 = spawnSync(
      ffmpeg,
      [
        '-hide_banner', '-nostats',
        '-i', tmpMixWav,
        '-af', `loudnorm=I=${targetLufs}:TP=${targetTp}:LRA=7:print_format=json`,
        '-f', 'null', '-',
      ],
      { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
    );
    const stats = parseLoudnormStats(p1.stderr || '');

    const normFilter = stats
      ? `loudnorm=I=${targetLufs}:TP=${targetTp}:LRA=7:` +
        `measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:` +
        `measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:` +
        `offset=${stats.target_offset}:linear=true:print_format=summary`
      : `loudnorm=I=${targetLufs}:TP=${targetTp}:LRA=7`;

    // Pass 2: Mux mastered 48kHz stereo AAC onto untouched H.264 video stream + faststart
    const p2 = spawnSync(
      ffmpeg,
      [
        '-y', '-hide_banner', '-loglevel', 'error',
        '-i', mp4Path,
        '-i', tmpMixWav,
        '-map', '0:v:0',
        '-map', '1:a:0',
        '-c:v', 'copy',
        '-af', normFilter,
        '-c:a', 'aac',
        '-b:a', '192k',
        '-ar', '48000',
        '-ac', '2',
        '-shortest',
        '-movflags', '+faststart',
        tmpOutMp4,
      ],
      { encoding: 'utf8' }
    );

    if (p2.status !== 0) {
      throw new Error(`FFmpeg mastering failed: ${p2.stderr}`);
    }

    fs.renameSync(tmpOutMp4, mp4Path);
    const before = stats
      ? `${Number(stats.input_i).toFixed(1)} LUFS / TP ${Number(stats.input_tp).toFixed(1)} dBTP`
      : 'unknown';
    console.log(
      `[Master] Done! ${hasSeparateStems ? 'Sidechain-ducked + ' : ''}normalized ${before} -> ${targetLufs} LUFS / ${targetTp} dBTP (+faststart)`
    );
    return { mp4Path, measuredBefore: stats, targetLufs, targetTp, ducked: hasSeparateStems };
  } finally {
    fs.rmSync(tmpMixWav, { force: true });
    fs.rmSync(tmpOutMp4, { force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: npm run master -- data/<slug>.json');
    process.exit(1);
  }
  masterVideo(path.resolve(inputPath));
}
