import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

/**
 * Renders a 1280x720 YouTube Thumbnail via Remotion <Still id="YouTubeThumbnail" />.
 * YouTube requires thumbnails <= 2 MB (JPEG guarantees crisp quality well under 2 MB).
 */
export function generateThumbnail(inputJsonPath, { format = 'jpeg' } = {}) {
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const slug = data.slug || 'video';
  const ext = format === 'png' ? 'png' : 'jpg';
  const outDir = path.join(ROOT, 'output');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${slug}-thumb.${ext}`);

  const remotionBin = path.join(ROOT, 'node_modules', '.bin', 'remotion');
  console.log(`[Thumbnail] Rendering 1280x720 YouTube thumbnail -> ${outPath}`);

  const args = [
    'still',
    'src/index.ts',
    'YouTubeThumbnail',
    outPath,
    `--props=${inputJsonPath}`,
    `--image-format=${format === 'png' ? 'png' : 'jpeg'}`,
  ];
  if (format !== 'png') {
    args.push('--jpeg-quality=92');
  }

  const res = spawnSync(remotionBin, args, { cwd: ROOT, stdio: 'inherit' });
  if (res.status !== 0) {
    throw new Error(`Thumbnail render failed with exit code ${res.status}`);
  }

  const bytes = fs.statSync(outPath).size;
  const kb = (bytes / 1024).toFixed(1);
  if (bytes > 2 * 1024 * 1024) {
    console.warn(`[Thumbnail] Warning: ${kb} KB exceeds YouTube's 2 MB limit — re-render as JPEG.`);
  } else {
    console.log(`[Thumbnail] Done! Saved ${outPath} (${kb} KB — under YouTube's 2 MB limit).`);
  }

  return outPath;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const inputPath = args.find((a) => !a.startsWith('--'));
  const format = args.includes('--png') ? 'png' : 'jpeg';
  if (!inputPath) {
    console.error('Usage: npm run thumbnail -- data/ai-money-pipeline-guide.json [--png]');
    process.exit(1);
  }
  generateThumbnail(path.resolve(inputPath), { format });
}
