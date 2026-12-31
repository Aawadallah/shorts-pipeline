import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CREDENTIALS_PATH = path.join(ROOT, 'credentials', 'client_secret.json');
const TOKEN_PATH = path.join(ROOT, 'credentials', 'token.json');
const SCOPES = ['https://www.googleapis.com/auth/youtube.upload'];

function openBrowser(url) {
  if (process.platform === 'darwin') {
    spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
  }
}

async function authorize() {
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

  if (fs.existsSync(TOKEN_PATH)) {
    oAuth2Client.setCredentials(JSON.parse(fs.readFileSync(TOKEN_PATH, 'utf8')));
    return oAuth2Client;
  }

  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
  });

  console.log('\n[5/5 Upload] Opening browser for one-time YouTube sign-in...');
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
  console.log(`[5/5 Upload] Saved OAuth token to ${TOKEN_PATH}`);
  return oAuth2Client;
}

export async function uploadShort(
  inputJsonPath,
  { privacy = 'private', categoryId = '28' } = {}
) {
  const data = JSON.parse(fs.readFileSync(inputJsonPath, 'utf8'));
  const suffix = data.style === 'neobrutalist' ? '-neo' : '';
  const preferredPath = path.join(ROOT, 'output', `${data.slug || 'short'}${suffix}.mp4`);
  const fallbackPath = path.join(ROOT, 'output', `${data.slug || 'short'}.mp4`);
  const videoPath = fs.existsSync(preferredPath) ? preferredPath : fallbackPath;

  if (!fs.existsSync(videoPath)) {
    throw new Error(`Rendered video not found at ${videoPath}. Run render first.`);
  }

  const auth = await authorize();
  const youtube = google.youtube({ version: 'v3', auth });

  const title = (data.youtube?.title || data.promptTitle || 'New Short #shorts')
    .replace(/[<>]/g, '')
    .slice(0, 100);
  const description = (data.youtube?.description || '#shorts').replace(/[<>]/g, '');
  const tags = Array.isArray(data.youtube?.tags) ? data.youtube.tags : ['shorts'];

  console.log(`[5/5 Upload] Uploading "${title}" (${privacy})...`);
  console.log(`             Tags: ${tags.join(', ')}`);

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
  const watchUrl = `https://youtube.com/shorts/${videoId}`;

  console.log(`[5/5 Upload] Uploaded! Video ID: ${videoId}`);
  console.log(`             YouTube Studio: ${studioUrl}`);
  console.log(`             Shorts URL:     ${watchUrl}`);
  return { videoId, studioUrl, watchUrl, privacy, title, tags };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const inputPath = args.find((a) => !a.startsWith('--'));
  const privacy = args.includes('--public')
    ? 'public'
    : args.includes('--unlisted')
      ? 'unlisted'
      : 'private';

  if (!inputPath) {
    console.error('Usage: node pipeline/5_upload.mjs data/script1_prompt_hack.json [--private|--unlisted|--public]');
    process.exit(1);
  }
  uploadShort(path.resolve(inputPath), { privacy }).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
