import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';
import { buildPinnedComment, resolvePlaylistId } from './lib/channel_config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CREDENTIALS_PATH = path.join(ROOT, 'credentials', 'client_secret.json');
const TOKEN_PATH = path.join(ROOT, 'credentials', 'token.json');

// Full YouTube Studio scopes unlock: upload, metadata updates, custom thumbnails,
// .srt caption uploads, and playlist assignment.
const SCOPES = [
  'https://www.googleapis.com/auth/youtube.upload',
  'https://www.googleapis.com/auth/youtube',
  'https://www.googleapis.com/auth/youtube.force-ssl',
];

function openBrowser(url) {
  if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}

export async function authorize({ forceReauth = false } = {}) {
  if (!fs.existsSync(CREDENTIALS_PATH)) {
    throw new Error(
      `Missing YouTube OAuth credentials at ${CREDENTIALS_PATH}.\n` +
        'See README.md ("YouTube Upload Setup") to download client_secret.json from Google Cloud Console.'
    );
  }

  const raw = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, 'utf8'));
  const creds = raw.installed || raw.web;
  const redirectUri = 'http://localhost:3847/oauth2callback';
  const oAuth2Client = new google.auth.OAuth2(
    creds.client_id,
    creds.client_secret,
    redirectUri
  );

  // Automatically save refreshed access tokens for future unattended runs
  oAuth2Client.on('tokens', (newTokens) => {
    const existing = fs.existsSync(TOKEN_PATH)
      ? JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8'))
      : {};
    fs.mkdirSync(path.dirname(TOKEN_PATH), { recursive: true });
    fs.writeFileSync(TOKEN_PATH, JSON.stringify({ ...existing, ...newTokens }, null, 2));
  });

  if (!forceReauth && fs.existsSync(TOKEN_PATH)) {
    oAuth2Client.setCredentials(JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8')));
    return oAuth2Client;
  }

  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
  });

  console.log('\n[5/5 Upload] Opening browser for YouTube OAuth authorization...');
  console.log('If it does not open automatically, visit:\n', authUrl, '\n');
  openBrowser(authUrl);

  const code = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, redirectUri);
      const authCode = url.searchParams.get('code');
      const authError = url.searchParams.get('error');
      if (authCode) {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<h2>YouTube authorization complete! You can close this tab.</h2>');
        server.close();
        resolve(authCode);
      } else if (authError) {
        res.writeHead(400, { 'Content-Type': 'text/html' });
        res.end(`<h2>Authorization failed: ${authError}</h2>`);
        server.close();
        reject(new Error(`OAuth error: ${authError}`));
      }
    });
    server.listen(3847, '127.0.0.1');
  });

  const { tokens } = await oAuth2Client.getToken(code);
  oAuth2Client.setCredentials(tokens);
  fs.mkdirSync(path.dirname(TOKEN_PATH), { recursive: true });
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
  console.log(`[5/5 Upload] Saved OAuth token (full Studio scopes) -> ${TOKEN_PATH}`);
  return oAuth2Client;
}

async function attachPostUploadAssets(youtube, videoId, data) {
  const slug = data.slug || 'short';
  let needsReauth = false;

  // 1. Custom Thumbnail (if rendered)
  const thumbPath = [
    path.join(ROOT, 'output', `${slug}-thumb.jpg`),
    path.join(ROOT, 'output', `${slug}-thumb.png`),
  ].find((p) => fs.existsSync(p));

  if (thumbPath) {
    try {
      const mimeType = thumbPath.endsWith('.png') ? 'image/png' : 'image/jpeg';
      await youtube.thumbnails.set({
        videoId,
        media: { mimeType, body: fs.createReadStream(thumbPath) },
      });
      console.log(`[5/5 Upload] Uploaded custom thumbnail -> ${path.basename(thumbPath)}`);
    } catch (err) {
      if (/insufficient|permission|scope/i.test(err.message)) needsReauth = true;
      console.warn(`[5/5 Upload] Thumbnail skipped (${err.message})`);
    }
  }

  // 2. Accurate Whisper .srt Captions (if exported)
  const srtPath = path.join(ROOT, 'output', `${slug}.srt`);
  if (fs.existsSync(srtPath)) {
    try {
      await youtube.captions.insert({
        part: ['snippet'],
        requestBody: {
          snippet: {
            videoId,
            language: data.lang === 'ar' ? 'ar' : 'en',
            name: data.lang === 'ar' ? 'Arabic (Whisper)' : 'English (Exact)',
            isDraft: false,
          },
        },
        media: {
          mimeType: 'application/x-subrip',
          body: fs.createReadStream(srtPath),
        },
      });
      console.log(`[5/5 Upload] Uploaded exact SRT captions -> ${path.basename(srtPath)}`);
    } catch (err) {
      if (/insufficient|permission|scope/i.test(err.message)) needsReauth = true;
      console.warn(`[5/5 Upload] SRT caption upload skipped (${err.message})`);
    }
  }

  // 3. Playlist assignment (if configured in JSON or channel.config.json; skip duplicates)
  const playlistId = resolvePlaylistId(data);
  if (playlistId) {
    try {
      const existing = await youtube.playlistItems.list({
        part: ['snippet'],
        playlistId,
        videoId,
        maxResults: 1,
      });
      if ((existing.data.items || []).length > 0) {
        console.log(`[5/5 Upload] Video already in playlist ${playlistId} (skipped duplicate).`);
      } else {
        await youtube.playlistItems.insert({
          part: ['snippet'],
          requestBody: {
            snippet: {
              playlistId,
              resourceId: { kind: 'youtube#video', videoId },
            },
          },
        });
        console.log(`[5/5 Upload] Added video to playlist ${playlistId}`);
      }
    } catch (err) {
      if (/insufficient|permission|scope/i.test(err.message)) needsReauth = true;
      console.warn(`[5/5 Upload] Playlist add skipped (${err.message})`);
    }
  }

  if (needsReauth) {
    console.log(
      '\n💡 Tip: Run `npm run upload:reauth` once to grant full Studio scopes (thumbnails, SRT captions, playlists, and metadata updates).'
    );
  }
}

export async function updateExistingVideo(inputJsonPath, videoId, { categoryId = '28' } = {}) {
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const auth = await authorize();
  const youtube = google.youtube({ version: 'v3', auth });

  const title = (data.youtube?.title || data.promptTitle || 'Updated Video')
    .replace(/[<>]/g, '')
    .slice(0, 100);
  const description = (data.youtube?.description || '').replace(/[<>]/g, '');
  const tags = Array.isArray(data.youtube?.tags) ? data.youtube.tags : [];

  console.log(`[5/5 Update] Updating metadata for video ${videoId}...`);
  await youtube.videos.update({
    part: ['snippet'],
    requestBody: {
      id: videoId,
      snippet: { title, description, tags, categoryId },
    },
  });
  console.log(`[5/5 Update] Updated title/description/tags -> "${title}"`);

  await attachPostUploadAssets(youtube, videoId, data);

  const pinned = data.youtube?.pinnedComment || buildPinnedComment(data);
  console.log(`\n📌 Ready-to-pin comment:\n${pinned}\n`);
  console.log(`🎬 YouTube Studio: https://studio.youtube.com/video/${videoId}/edit`);
  return { videoId, title, tags };
}

export async function uploadShort(
  inputJsonPath,
  { privacy = 'private', categoryId = '28' } = {}
) {
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const isLongform = data.composition === 'AiMoneyPipelineVideo' || data.format === 'longform';
  const suffix = !isLongform && data.style === 'neobrutalist' ? '-neo' : '';
  const preferredPath = path.join(ROOT, 'output', `${data.slug || 'short'}${suffix}.mp4`);
  const fallbackPath = path.join(ROOT, 'output', `${data.slug || 'short'}.mp4`);
  const videoPath = fs.existsSync(preferredPath) ? preferredPath : fallbackPath;

  if (!fs.existsSync(videoPath)) {
    throw new Error(`Rendered video not found at ${videoPath}. Run render first.`);
  }

  const auth = await authorize();
  const youtube = google.youtube({ version: 'v3', auth });

  const title = (data.youtube?.title || data.promptTitle || 'New Video')
    .replace(/[<>]/g, '')
    .slice(0, 100);
  const description = (data.youtube?.description || (isLongform ? '' : '#shorts')).replace(
    /[<>]/g,
    ''
  );
  const tags = Array.isArray(data.youtube?.tags) ? data.youtube.tags : isLongform ? [] : ['shorts'];

  console.log(`[5/5 Upload] Uploading "${title}" (${privacy})...`);
  console.log(`             Tags (${tags.length}): ${tags.join(', ')}`);

  const res = await youtube.videos.insert({
    part: ['snippet', 'status'],
    requestBody: {
      snippet: {
        title,
        description,
        tags,
        categoryId,
      },
      status: {
        privacyStatus: privacy,
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      body: fs.createReadStream(videoPath),
    },
  });

  const videoId = res.data.id;
  const studioUrl = `https://studio.youtube.com/video/${videoId}/edit`;
  const watchUrl = isLongform
    ? `https://www.youtube.com/watch?v=${videoId}`
    : `https://youtube.com/shorts/${videoId}`;

  console.log(`[5/5 Upload] Uploaded! Video ID: ${videoId}`);
  await attachPostUploadAssets(youtube, videoId, data);

  const pinned = data.youtube?.pinnedComment || buildPinnedComment(data);
  console.log(`\n             YouTube Studio: ${studioUrl}`);
  console.log(`             Watch URL:      ${watchUrl}`);
  console.log(`\n📌 Ready-to-pin comment:\n${pinned}\n`);
  return { videoId, studioUrl, watchUrl, privacy, title, tags };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--reauth')) {
    authorize({ forceReauth: true }).catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
  } else {
    const updateIdx = args.indexOf('--update');
    const updateVideoId = updateIdx !== -1 ? args[updateIdx + 1] : null;
    const inputPath = args.find((a, i) => !a.startsWith('--') && (updateIdx === -1 || i !== updateIdx + 1));
    const privacy = args.includes('--public')
      ? 'public'
      : args.includes('--unlisted')
        ? 'unlisted'
        : 'private';

    if (!inputPath) {
      console.error(
        'Usage:\n' +
          '  node pipeline/5_upload.mjs data/<slug>.json [--private|--unlisted|--public]\n' +
          '  node pipeline/5_upload.mjs data/<slug>.json --update <videoId>\n' +
          '  node pipeline/5_upload.mjs --reauth'
      );
      process.exit(1);
    }

    const runner = updateVideoId
      ? updateExistingVideo(path.resolve(inputPath), updateVideoId)
      : uploadShort(path.resolve(inputPath), { privacy });

    runner.catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
  }
}
