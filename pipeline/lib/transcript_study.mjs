import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function resolveYtDlp() {
  for (const bin of ['/opt/homebrew/bin/yt-dlp', '/usr/local/bin/yt-dlp', 'yt-dlp']) {
    const chk = spawnSync(bin, ['--version'], { encoding: 'utf8' });
    if (chk.status === 0) return bin;
  }
  return null;
}

function parseVttToLines(vttText) {
  const lines = vttText.split(/\r?\n/);
  const result = [];
  let currentStart = 0;

  const toSec = (ts) => {
    const m = ts.match(/(\d+):(\d+):(\d+)\.(\d+)/);
    if (!m) return 0;
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line === 'WEBVTT' || line.startsWith('Kind:') || line.startsWith('Language:') || line.startsWith('NOTE')) {
      continue;
    }
    const tsMatch = line.match(/^(\d{2}:\d{2}:\d{2}\.\d{3})\s+-->\s+/);
    if (tsMatch) {
      currentStart = toSec(tsMatch[1]);
      continue;
    }
    if (/^\d+$/.test(line)) continue;

    // Strip inline VTT tags (<c>, <00:00:01.000>, etc.)
    const clean = line
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();

    if (!clean) continue;
    // Skip duplicate rolling-caption repeats
    const prev = result[result.length - 1];
    if (prev && (prev.text === clean || prev.text.endsWith(clean))) continue;
    if (prev && clean.startsWith(prev.text)) {
      prev.text = clean;
      continue;
    }
    result.push({ startSec: Number(currentStart.toFixed(1)), text: clean });
  }
  return result;
}

/**
 * Fetches public subtitles/transcript metadata from a YouTube video via yt-dlp
 * (NEVER downloads video — strictly for studying outlier hooks, pacing & structure).
 */
export function studyOutlierTranscript(urlOrId) {
  const ytDlp = resolveYtDlp();
  if (!ytDlp) {
    throw new Error('yt-dlp not found. Install with: brew install yt-dlp');
  }
  const url = /^https?:\/\//i.test(urlOrId)
    ? urlOrId
    : `https://www.youtube.com/watch?v=${urlOrId}`;

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ytstudy-'));
  try {
    // 1. Metadata (fast, JSON)
    const metaRes = spawnSync(
      ytDlp,
      ['--skip-download', '--dump-single-json', '--no-warnings', url],
      { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }
    );
    const meta = metaRes.status === 0 ? JSON.parse(metaRes.stdout || '{}') : {};

    // 2. Public English subtitles (manual preferred, auto fallback)
    spawnSync(
      ytDlp,
      [
        '--skip-download',
        '--no-warnings',
        '--write-sub',
        '--write-auto-sub',
        '--sub-lang', 'en.*,en',
        '--sub-format', 'vtt',
        '-o', path.join(tmpDir, 'sub.%(ext)s'),
        url,
      ],
      { encoding: 'utf8' }
    );

    const vttFiles = fs
      .readdirSync(tmpDir)
      .filter((f) => f.endsWith('.vtt'))
      .sort((a, b) => a.length - b.length);

    let cues = [];
    if (vttFiles.length > 0) {
      cues = parseVttToLines(fs.readFileSync(path.join(tmpDir, vttFiles[0]), 'utf8'));
    }

    const fullText = cues.map((c) => c.text).join(' ').replace(/\s+/g, ' ').trim();
    const wordCount = fullText ? fullText.split(/\s+/).length : 0;
    const durationSec = Number(meta.duration || 0);
    const wpm = durationSec > 0 ? Math.round((wordCount / durationSec) * 60) : 0;
    const hookText = cues
      .filter((c) => c.startSec <= 15)
      .map((c) => c.text)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    return {
      id: meta.id || urlOrId,
      title: meta.title || '',
      channel: meta.channel || meta.uploader || '',
      views: Number(meta.view_count || 0),
      durationSec,
      wordCount,
      wpm,
      hasTranscript: cues.length > 0,
      hookFirst15s: hookText.slice(0, 420),
      transcriptExcerpt: fullText.slice(0, 2400),
      url,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const target = process.argv[2];
  if (!target) {
    console.error('Usage: npm run study -- "<youtube-url-or-id>"');
    process.exit(1);
  }
  const r = studyOutlierTranscript(target);
  console.log(`\n🎬 Outlier Hook & Transcript Study`);
  console.log(`   Title:    ${r.title}`);
  console.log(`   Channel:  ${r.channel} | ${r.views.toLocaleString()} views | ${r.durationSec}s`);
  console.log(`   Pacing:   ${r.wordCount} words (~${r.wpm} WPM)`);
  if (!r.hasTranscript) {
    console.log('\n   (No public English captions available for this video.)\n');
  } else {
    console.log(`\n🪝 Opening Hook (0–15s):\n   "${r.hookFirst15s}"`);
    console.log(`\n📝 Structure Excerpt (study pattern only — never copy):\n   ${r.transcriptExcerpt.slice(0, 1200)}...\n`);
  }
}
