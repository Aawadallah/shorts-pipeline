import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const CONFIG_PATH = path.join(ROOT, 'channel.config.json');

export function loadChannelConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    return {
      brandHandle: process.env.BRAND_HANDLE || '@Aawadallah',
      brandBadge: process.env.BRAND_BADGE || 'A',
      repoUrl: '',
      ctaTopLinks: [],
      affiliates: [],
      community: null,
      businessEmail: '',
      playlists: {},
      disclaimer: '',
      defaultPinnedQuestion: '',
      voiceStyleGuide: [],
    };
  }
  return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
}

function formatLinkLine(item) {
  if (!item || !item.url || !String(item.url).trim()) return null;
  const emoji = item.emoji ? `${item.emoji} ` : '';
  return `${emoji}${item.label}: ${item.url.trim()}`;
}

export function formatChaptersBlock(chapters) {
  if (!Array.isArray(chapters) || chapters.length === 0) return '';
  const fmt = (s) => {
    const n = Math.max(0, Math.floor(Number(s) || 0));
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  };
  return 'Chapters:\n' + chapters.map((c) => `${fmt(c.startSec)} ${c.label}`).join('\n');
}

/**
 * Builds a high-converting YouTube description with:
 * 1) Punchy 1-line hook + top-of-fold links (visible BEFORE "Show more")
 * 2) Core summary
 * 3) Clickable chapters (if long-form)
 * 4) Active affiliate/community/business links (skips blank placeholders)
 * 5) Compliance disclaimer + hashtags
 */
export function composeYouTubeDescription({
  hookLine,
  body,
  chapters = [],
  hashtags = [],
  isShort = false,
  config = loadChannelConfig(),
}) {
  const sections = [];

  if (hookLine && hookLine.trim()) {
    sections.push(hookLine.trim());
  }

  const topLines = (config.ctaTopLinks || []).map(formatLinkLine).filter(Boolean);
  if (topLines.length > 0) {
    sections.push(topLines.join('\n'));
  }

  if (body && body.trim()) {
    sections.push(body.trim());
  }

  const chapBlock = formatChaptersBlock(chapters);
  if (chapBlock) {
    sections.push(chapBlock);
  }

  const extraLinks = [
    ...(config.affiliates || []).map(formatLinkLine),
    formatLinkLine(config.community),
    config.businessEmail ? `📧 Business: ${config.businessEmail}` : null,
  ].filter(Boolean);
  if (extraLinks.length > 0) {
    sections.push(`Resources & Community:\n${extraLinks.join('\n')}`);
  }

  if (!isShort && config.disclaimer) {
    sections.push(config.disclaimer);
  }

  const cleanTags = Array.from(
    new Set(
      hashtags
        .map((t) => String(t).trim())
        .filter(Boolean)
        .map((t) => (t.startsWith('#') ? t : `#${t.replace(/\s+/g, '')}`))
    )
  );
  if (isShort && !cleanTags.some((t) => t.toLowerCase() === '#shorts')) {
    cleanTags.unshift('#shorts');
  }
  if (!isShort) {
    const filtered = cleanTags.filter((t) => t.toLowerCase() !== '#shorts');
    if (filtered.length > 0) sections.push(filtered.join(' '));
  } else if (cleanTags.length > 0) {
    sections.push(cleanTags.join(' '));
  }

  return sections.join('\n\n');
}

export function buildPinnedComment(data, config = loadChannelConfig()) {
  const lines = [];
  const isCoffee =
    data?.channel === 'coffee' || data?.youtube?.playlistKey === 'coffee';

  if (isCoffee) {
    const plId = config.playlists?.coffee;
    if (plId) {
      lines.push(`☕ More coffee recipes & brew science: https://www.youtube.com/playlist?list=${plId}`);
    }
    const activeCoffee = (config.coffeeAffiliates || []).map(formatLinkLine).filter(Boolean);
    if (activeCoffee.length > 0) {
      lines.push(...activeCoffee);
    }
  } else {
    if (config.repoUrl) {
      lines.push(`💻 Grab the full source code & setup guide here: ${config.repoUrl}`);
    }
    const activeProducts = (config.ctaTopLinks || [])
      .slice(1)
      .map(formatLinkLine)
      .filter(Boolean);
    if (activeProducts.length > 0) {
      lines.push(...activeProducts);
    }
  }

  const question =
    data?.youtube?.pinnedQuestion ||
    config.defaultPinnedQuestion ||
    'What topic or build should we automate next?';
  lines.push(`👇 ${question}`);
  return lines.join('\n\n');
}

export function resolvePlaylistId(data, config = loadChannelConfig()) {
  if (data?.youtube?.playlistId) return data.youtube.playlistId;
  if (data?.youtube?.playlistKey === 'none') return '';
  const key = data?.youtube?.playlistKey || config.defaultPlaylistKey;
  if (key && config.playlists?.[key]) return config.playlists[key];
  return '';
}
