import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { planShort } from './1_plan.mjs';
import { generateVoice } from './2_voice.mjs';
import { generateCaptions } from './3_captions.mjs';
import { renderShort } from './4_render.mjs';
import { uploadShort } from './5_upload.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const get = (flag) => {
    const idx = argv.indexOf(flag);
    return idx !== -1 ? argv[idx + 1] : null;
  };
  return {
    input: get('--input'),
    idea: get('--idea'),
    rawScript: get('--raw-script'),
    upload: argv.includes('--upload'),
    privacy: argv.includes('--public')
      ? 'public'
      : argv.includes('--unlisted')
        ? 'unlisted'
        : 'private',
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  let jsonPath;

  if (opts.idea || opts.rawScript) {
    const rawText = opts.rawScript ? fs.readFileSync(path.resolve(opts.rawScript), 'utf8') : null;
    jsonPath = await planShort({ idea: opts.idea, rawScript: rawText });
  } else {
    jsonPath = path.resolve(opts.input || path.join(ROOT, 'data', 'script1_prompt_hack.json'));
  }

  console.log(`\n=== Building Short from ${jsonPath} ===\n`);

  await generateVoice(jsonPath);
  await generateCaptions(jsonPath);
  const mp4Path = renderShort(jsonPath);

  if (opts.upload) {
    await uploadShort(jsonPath, { privacy: opts.privacy });
  } else {
    console.log(`\nAll done! Preview your video:\n  open "${mp4Path}"`);
    console.log(`To upload to YouTube (as Private):\n  npm run upload -- "${jsonPath}"\n`);
  }
}

main().catch((err) => {
  console.error('\nPipeline error:', err.message);
  process.exit(1);
});
