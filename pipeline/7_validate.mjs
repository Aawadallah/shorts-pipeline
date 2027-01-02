import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function resolveMediaTools() {
  for (const dir of ['/opt/homebrew/bin', '/usr/local/bin']) {
    const ff = path.join(dir, 'ffmpeg');
    const fp = path.join(dir, 'ffprobe');
    if (fs.existsSync(ff) && fs.existsSync(fp)) {
      return { ffmpeg: ff, ffprobe: fp, env: process.env, isSystem: true };
    }
  }
  const candidates = [
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-darwin-arm64'),
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-darwin-x64'),
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-linux-x64-gnu'),
    path.join(ROOT, 'node_modules', '@remotion', 'compositor-linux-arm64-gnu'),
  ];
  const compDir = candidates.find((d) => fs.existsSync(path.join(d, 'ffprobe')));
  if (!compDir) return null;
  return {
    ffmpeg: path.join(compDir, 'ffmpeg'),
    ffprobe: path.join(compDir, 'ffprobe'),
    env: { ...process.env, DYLD_LIBRARY_PATH: compDir, LD_LIBRARY_PATH: compDir },
    isSystem: false,
  };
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
  return {
    peakDb: 20 * Math.log10(Math.max(1e-9, peak / 32768)),
    rmsDb: 20 * Math.log10(Math.max(1e-9, rms / 32768)),
    clipped,
  };
}

function runEbur128(tools, mp4Path) {
  const res = spawnSync(
    tools.ffmpeg,
    ['-hide_banner', '-nostats', '-i', mp4Path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
    { env: tools.env, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
  );
  const err = res.stderr || '';
  const iMatch = err.match(/Integrated loudness:\s*\n\s*I:\s*([-\d.]+)\s*LUFS/);
  const tpMatch = err.match(/True peak:\s*\n\s*Peak:\s*([-\d.]+)\s*dBFS/);
  if (!iMatch) return null;
  return {
    lufs: Number(iMatch[1]),
    truePeak: tpMatch ? Number(tpMatch[1]) : null,
  };
}

function runBlackDetect(tools, mp4Path) {
  const res = spawnSync(
    tools.ffmpeg,
    ['-hide_banner', '-nostats', '-i', mp4Path, '-vf', 'blackdetect=d=0.4:pix_th=0.05', '-an', '-f', 'null', '-'],
    { env: tools.env, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
  );
  return (res.stderr || '').match(/black_start:[\d.]+\s+black_end:[\d.]+\s+black_duration:[\d.]+/g) || [];
}

function runFreezeDetect(tools, mp4Path) {
  const res = spawnSync(
    tools.ffmpeg,
    ['-hide_banner', '-nostats', '-i', mp4Path, '-vf', 'freezedetect=n=0.003:d=8', '-an', '-f', 'null', '-'],
    { env: tools.env, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
  );
  return (res.stderr || '').match(/freeze_duration:\s*[\d.]+/g) || [];
}

function generateContactSheet(tools, mp4Path, durationSec, isLongform, outPath) {
  const cols = 3;
  const rows = 2;
  const total = cols * rows;
  const fpsVal = (total / Math.max(1, durationSec - 0.5)).toFixed(4);
  const tileW = isLongform ? 640 : 360;
  spawnSync(
    tools.ffmpeg,
    [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', mp4Path,
      '-vf', `fps=${fpsVal},scale=${tileW}:-1,tile=${cols}x${rows}`,
      '-frames:v', '1',
      '-q:v', '3',
      outPath,
    ],
    { env: tools.env }
  );
  return fs.existsSync(outPath) ? outPath : null;
}

export function validateVideo(inputJsonPath, { makeSheet = false } = {}) {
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

  // 3. Video + Audio stream & deep FFmpeg checks
  const mp4Path = resolveVideoPath(data);
  let sheetPath = null;

  if (!fs.existsSync(mp4Path)) {
    add('FAIL', 'Rendered MP4', `Not found at ${mp4Path}`);
  } else {
    const sizeMb = (fs.statSync(mp4Path).size / (1024 * 1024)).toFixed(1);
    const tools = resolveMediaTools();
    if (!tools) {
      add('WARN', 'Stream Probe', `MP4 exists (${sizeMb} MB), but ffprobe binary not found`);
    } else {
      const probeJson = execFileSync(
        tools.ffprobe,
        ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', mp4Path],
        { env: tools.env, encoding: 'utf8' }
      );
      const probe = JSON.parse(probeJson);
      const v = probe.streams.find((s) => s.codec_type === 'video');
      const a = probe.streams.find((s) => s.codec_type === 'audio');
      const durSec = Number(v?.duration || probe.format?.duration || 0);

      if (!v) {
        add('FAIL', 'Video Stream', 'No video stream found');
      } else {
        const expectedRes = isLongform ? '1920x1080' : '1080x1920';
        const actualRes = `${v.width}x${v.height}`;
        add(
          actualRes === expectedRes ? 'PASS' : 'WARN',
          'Video Stream',
          `${v.codec_name} ${actualRes} @ ${v.r_frame_rate} fps · ${durSec.toFixed(2)}s · ${sizeMb} MB`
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
            tools.ffmpeg,
            ['-y', '-v', 'error', '-i', mp4Path, '-vn', '-ac', '2', '-ar', '48000', '-f', 'wav', tmpWav],
            { env: tools.env }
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
              'Audio Peaks',
              `Peak ${stats.peakDb.toFixed(2)} dBFS · RMS ${stats.rmsDb.toFixed(2)} dBFS · ${stats.clipped} clipped`
            );
          }
        } finally {
          fs.rmSync(tmpWav, { force: true });
        }

        if (tools.isSystem) {
          const ebu = runEbur128(tools, mp4Path);
          if (ebu) {
            const status =
              ebu.truePeak !== null && ebu.truePeak > -0.1
                ? 'FAIL'
                : ebu.lufs < -17.5 || ebu.lufs > -10.0
                  ? 'WARN'
                  : 'PASS';
            add(
              status,
              'Broadcast LUFS',
              `${ebu.lufs.toFixed(1)} LUFS · TP ${ebu.truePeak !== null ? ebu.truePeak.toFixed(1) : '?'} dBTP (target -14 LUFS)`
            );
          }
        }
      }

      if (tools.isSystem && v) {
        const blacks = runBlackDetect(tools, mp4Path);
        add(
          blacks.length > 0 ? 'WARN' : 'PASS',
          'Black Frames',
          blacks.length > 0 ? `${blacks.length} black segment(s): ${blacks[0]}` : 'None detected'
        );

        const freezes = runFreezeDetect(tools, mp4Path);
        add(
          freezes.length > 0 ? 'WARN' : 'PASS',
          'Freeze Frames',
          freezes.length > 0 ? `${freezes.length} long static hold(s) (>8s)` : 'Dynamic throughout'
        );

        if (makeSheet && durSec > 1) {
          const outSheet = path.join(ROOT, 'output', `${slug}-sheet.jpg`);
          sheetPath = generateContactSheet(tools, mp4Path, durSec, isLongform, outSheet);
          if (sheetPath) {
            add('PASS', 'Contact Sheet', path.relative(ROOT, sheetPath));
          }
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
  return { checks, fails, warns, ok: fails === 0, sheetPath };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const inputPath = args.find((a) => !a.startsWith('--'));
  const makeSheet = args.includes('--sheet');
  if (!inputPath) {
    console.error('Usage: npm run validate -- data/<slug>.json [--sheet]');
    process.exit(1);
  }
  const res = validateVideo(path.resolve(inputPath), { makeSheet });
  if (!res.ok) process.exit(1);
}
