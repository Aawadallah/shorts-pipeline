import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function findRemotionCompositorDir() {
  const candidates = [
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-darwin-arm64'),
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-darwin-x64'),
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-linux-x64-gnu'),
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-linux-arm64-gnu'),
  ];
  return candidates.find((d) => fs.existsSync(path.join(d, 'ffprobe'))) || null;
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

function analyzeAudioWav(wavPath) {
  const buf = fs.readFileSync(wavPath);
  const dataIdx = buf.indexOf(Buffer.from('data'));
  if (dataIdx === -1) return null;
  const dataSize = buf.readUInt32LE(dataIdx + 4);
  const start = dataIdx + 8;
  const sampleCount = Math.floor(Math.min(dataSize, buf.length - start) / 2);

  let peak = 0;
  let sumSq = 0;
  let clipped = 0;
  for (let i = 0; i < sampleCount; i++) {
    const s = buf.readInt16LE(start + i * 2);
    const a = Math.abs(s);
    if (a > peak) peak = a;
    if (a >= 32766) clipped++;
    sumSq += s * s;
  }
  const rms = Math.sqrt(sumSq / Math.max(1, sampleCount));
  const peakDb = 20 * Math.log10(Math.max(1e-9, peak / 32768));
  const rmsDb = 20 * Math.log10(Math.max(1e-9, rms / 32768));
  return { peakDb, rmsDb, clipped, sampleCount };
}

export function validateVideo(inputJsonPath) {
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const slug = data.slug || 'video';
  const isLongform = data.composition === 'AiMoneyPipelineVideo' || data.format === 'longform';
  const checks = [];
  const add = (status, name, detail) => checks.push({ status, name, detail });

  // 1. Metadata checks
  const title = data.youtube?.title || '';
  if (!title) add('FAIL', 'YouTube Title', 'Missing youtube.title');
  else if (title.length > 100) add('FAIL', 'YouTube Title', `${title.length} chars (YouTube max is 100)`);
  else if (title.length > 70) add('WARN', 'YouTube Title', `${title.length} chars (may truncate on mobile; aim ≤ 65)`);
  else add('PASS', 'YouTube Title', `${title.length} chars: "${title}"`);

  const tags = Array.isArray(data.youtube?.tags) ? data.youtube.tags : [];
  const tagChars = tags.join(', ').length;
  if (tagChars > 500) add('FAIL', 'YouTube Tags', `${tagChars}/500 chars exceeds YouTube limit`);
  else if (tags.length === 0) add('WARN', 'YouTube Tags', 'No tags configured');
  else add('PASS', 'YouTube Tags', `${tags.length} tags (${tagChars}/500 chars)`);

  const desc = data.youtube?.description || '';
  const hasShortsTag = /#shorts\b/i.test(`${title} ${desc}`);
  if (isLongform && hasShortsTag) {
    add('WARN', 'Format Hygiene', 'Long-form video contains #shorts tag — remove it');
  } else {
    add('PASS', 'Format Hygiene', isLongform ? 'Long-form 16:9 (no #shorts tag)' : 'Vertical Short');
  }

  if (desc.includes('http://') || desc.includes('https://')) {
    add('PASS', 'Monetization / CTA Links', 'Description contains active link(s)');
  } else {
    add('WARN', 'Monetization / CTA Links', 'No URL in description (add repo/product/newsletter link)');
  }

  // 2. SRT & Thumbnail checks
  const srtPath = path.join(ROOT, 'output', `${slug}.srt`);
  if (fs.existsSync(srtPath)) {
    const cues = (fs.readFileSync(srtPath, 'utf8').match(/-->/g) || []).length;
    add('PASS', 'SRT Subtitles', `${cues} cues at output/${slug}.srt`);
  } else {
    add('WARN', 'SRT Subtitles', `Missing output/${slug}.srt (run: npm run captions -- ${path.relative(ROOT, inputJsonPath)} --srt-only)`);
  }

  const thumbPath = [
    path.join(ROOT, 'output', `${slug}-thumb.jpg`),
    path.join(ROOT, 'output', `${slug}-thumb.png`),
  ].find((p) => fs.existsSync(p));
  if (thumbPath) {
    const sz = fs.statSync(thumbPath).size;
    if (sz > 2 * 1024 * 1024) {
      add('FAIL', 'Thumbnail Size', `${(sz / 1024 / 1024).toFixed(2)} MB exceeds YouTube 2 MB limit`);
    } else {
      add('PASS', 'Custom Thumbnail', `${(sz / 1024).toFixed(1)} KB at ${path.relative(ROOT, thumbPath)}`);
    }
  } else if (isLongform) {
    add('WARN', 'Custom Thumbnail', `Missing thumbnail (run: npm run thumbnail -- ${path.relative(ROOT, inputJsonPath)})`);
  }

  // 3. Video + Audio stream verification via ffprobe / ffmpeg
  const mp4Path = resolveVideoPath(data);
  if (!fs.existsSync(mp4Path)) {
    add('FAIL', 'Rendered MP4', `Not found at ${mp4Path}`);
  } else {
    const sizeMb = (fs.statSync(mp4Path).size / (1024 * 1024)).toFixed(1);
    const compDir = findRemotionCompositorDir();
    if (!compDir) {
      add('WARN', 'Stream Probe', `MP4 exists (${sizeMb} MB), but Remotion ffprobe binary not found`);
    } else {
      const env = { ...process.env, DYLD_LIBRARY_PATH: compDir, LD_LIBRARY_PATH: compDir };
      const probeJson = execFileSync(
        path.join(compDir, 'ffprobe'),
        ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', mp4Path],
        { env, encoding: 'utf8' }
      );
      const probe = JSON.parse(probeJson);
      const v = probe.streams.find((s) => s.codec_type === 'video');
      const a = probe.streams.find((s) => s.codec_type === 'audio');

      if (!v) {
        add('FAIL', 'Video Stream', 'No video stream found');
      } else {
        const expectedRes = isLongform ? '1920x1080' : '1080x1920';
        const actualRes = `${v.width}x${v.height}`;
        add(
          actualRes === expectedRes ? 'PASS' : 'WARN',
          'Video Stream',
          `${v.codec_name} ${actualRes} @ ${v.r_frame_rate} fps · ${Number(v.duration).toFixed(2)}s · ${sizeMb} MB`
        );
      }

      if (!a) {
        add('FAIL', 'Audio Stream', 'No audio stream found');
      } else {
        const syncDiff = v ? Math.abs(Number(v.duration) - Number(a.duration)) : 0;
        add(
          syncDiff <= 0.2 ? 'PASS' : 'WARN',
          'Audio Sync',
          `${a.codec_name} ${a.sample_rate}Hz ${a.channels}ch · A/V diff ${syncDiff.toFixed(3)}s`
        );

        const tmpWav = path.join(ROOT, 'output', `.${slug}-qa-audio.wav`);
        try {
          execFileSync(
            path.join(compDir, 'ffmpeg'),
            ['-y', '-v', 'error', '-i', mp4Path, '-vn', '-ac', '2', '-ar', '48000', '-f', 'wav', tmpWav],
            { env }
          );
          const stats = analyzeAudioWav(tmpWav);
          if (stats) {
            const status =
              stats.clipped > 20 || stats.peakDb > -0.2
                ? 'FAIL'
                : stats.rmsDb < -36
                  ? 'WARN'
                  : 'PASS';
            add(
              status,
              'Audio Loudness',
              `Peak ${stats.peakDb.toFixed(2)} dBFS · RMS ${stats.rmsDb.toFixed(2)} dBFS · ${stats.clipped} clipped samples`
            );
          }
        } finally {
          fs.rmSync(tmpWav, { force: true });
        }
      }
    }
  }

  console.log(`\n🛡️  Pre-Publish QA Report — ${path.basename(inputJsonPath)}\n`);
  for (const c of checks) {
    const icon = c.status === 'PASS' ? '✅' : c.status === 'WARN' ? '⚠️ ' : '❌';
    console.log(`  ${icon} [${c.status}] ${c.name.padEnd(22)} ${c.detail}`);
  }
  const fails = checks.filter((c) => c.status === 'FAIL').length;
  const warns = checks.filter((c) => c.status === 'WARN').length;
  console.log(`\nSummary: ${checks.length - fails - warns} passed, ${warns} warnings, ${fails} failed.\n`);
  return { checks, fails, warns, ok: fails === 0 };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: npm run validate -- data/ai-money-pipeline-guide.json');
    process.exit(1);
  }
  const res = validateVideo(path.resolve(inputPath));
  if (!res.ok) process.exit(1);
}
