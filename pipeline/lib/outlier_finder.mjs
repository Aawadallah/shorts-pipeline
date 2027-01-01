import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';
import { authorize } from '../5_upload.mjs';

function parseIsoDurationSeconds(iso = '') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}

/**
 * Finds viral YouTube "outlier" videos — recent US videos whose views massively
 * exceed their channel's subscriber count (pure topic + packaging signal).
 *
 * Quota cost: ~102 units per call (100 search + 1 videos.list + 1 channels.list).
 */
export async function findOutliers(
  query,
  {
    days = 45,
    maxResults = 25,
    mode = 'any', // 'shorts' | 'long' | 'any'
    regionCode = 'US',
    channel = 'default',
  } = {}
) {
  const auth = await authorize({ channel });
  const youtube = google.youtube({ version: 'v3', auth });

  const publishedAfter = new Date(Date.now() - days * 86400 * 1000).toISOString();
  const searchParams = {
    part: ['id'],
    q: query,
    type: ['video'],
    maxResults: Math.min(50, maxResults),
    order: 'viewCount',
    publishedAfter,
    regionCode,
    relevanceLanguage: 'en',
  };
  if (mode === 'shorts') searchParams.videoDuration = 'short';
  if (mode === 'long') searchParams.videoDuration = 'medium';

  const searchRes = await youtube.search.list(searchParams);
  const videoIds = (searchRes.data.items || [])
    .map((item) => item.id?.videoId)
    .filter(Boolean);

  if (videoIds.length === 0) return [];

  const videosRes = await youtube.videos.list({
    part: ['snippet', 'statistics', 'contentDetails'],
    id: videoIds,
  });
  const videos = videosRes.data.items || [];

  const channelIds = Array.from(
    new Set(videos.map((v) => v.snippet?.channelId).filter(Boolean))
  );
  const channelsRes = await youtube.channels.list({
    part: ['statistics'],
    id: channelIds,
  });
  const subsByChannel = new Map();
  for (const ch of channelsRes.data.items || []) {
    subsByChannel.set(ch.id, Number(ch.statistics?.subscriberCount || 0));
  }

  const now = Date.now();
  const results = videos
    .map((v) => {
      const durationSec = parseIsoDurationSeconds(v.contentDetails?.duration);
      const views = Number(v.statistics?.viewCount || 0);
      const likes = Number(v.statistics?.likeCount || 0);
      const comments = Number(v.statistics?.commentCount || 0);
      const subs = subsByChannel.get(v.snippet?.channelId) || 0;
      const ageDays = Math.max(
        0.5,
        (now - new Date(v.snippet?.publishedAt || now).getTime()) / 86400000
      );
      const outlierRatio = views / Math.max(subs, 500);
      const viewsPerDay = Math.round(views / ageDays);
      const engagementPct = views > 0 ? ((likes + comments) / views) * 100 : 0;
      const isShort = durationSec > 0 && durationSec <= 65;
      return {
        id: v.id,
        title: v.snippet?.title || '',
        channel: v.snippet?.channelTitle || '',
        subs,
        views,
        viewsPerDay,
        outlierRatio: Number(outlierRatio.toFixed(1)),
        durationSec,
        isShort,
        engagementPct: Number(engagementPct.toFixed(2)),
        ageDays: Number(ageDays.toFixed(1)),
        url: isShort
          ? `https://youtube.com/shorts/${v.id}`
          : `https://www.youtube.com/watch?v=${v.id}`,
      };
    })
    .filter((r) => {
      if (mode === 'shorts') return r.isShort;
      if (mode === 'long') return r.durationSec >= 180;
      return true;
    })
    .filter((r) => r.views >= 3000)
    .sort((a, b) => b.outlierRatio - a.outlierRatio || b.viewsPerDay - a.viewsPerDay);

  return results;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const getFlag = (flag) => {
    const i = args.indexOf(flag);
    return i !== -1 ? args[i + 1] : undefined;
  };
  const days = Number(getFlag('--days') || 45);
  const channel = getFlag('--channel') || 'default';
  const mode = args.includes('--shorts')
    ? 'shorts'
    : args.includes('--long')
      ? 'long'
      : 'any';
  const flagVals = new Set([getFlag('--days'), getFlag('--channel')].filter(Boolean));
  const query = args.filter((a) => !a.startsWith('--') && !flagVals.has(a)).join(' ').trim();

  if (!query) {
    console.error('Usage: npm run outliers -- "<topic>" [--shorts|--long] [--days 45] [--channel tech|coffee]');
    process.exit(1);
  }

  findOutliers(query, { days, mode, channel })
    .then((rows) => {
      console.log(`\n🚀 YouTube US Outlier Report — "${query}" (${mode}, last ${days}d)\n`);
      if (rows.length === 0) {
        console.log('No strong outliers found — try widening --days or broadening the query.');
        return;
      }
      rows.slice(0, 10).forEach((r, i) => {
        const tag = r.isShort ? 'SHORT' : `${Math.round(r.durationSec / 60)}m`;
        console.log(
          `${String(i + 1).padStart(2, ' ')}. [${r.outlierRatio}× subs | ${r.viewsPerDay.toLocaleString()}/day | ${tag}] ${r.title}`
        );
        console.log(
          `    ${r.views.toLocaleString()} views · ${r.subs.toLocaleString()} subs · ${r.engagementPct}% eng · ${r.channel} (${r.ageDays}d ago)`
        );
        console.log(`    ${r.url}`);
      });
      console.log('');
    })
    .catch((err) => {
      console.error('Outlier scan failed:', err.message);
      process.exit(1);
    });
}
