import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeTopicDemand } from './lib/niche_research.mjs';
import { findOutliers } from './lib/outlier_finder.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

export function loadEnvFile() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function extractKeywords(idea) {
  const stop = new Set([
    'a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'with', 'use', 'using',
    'how', 'why', 'what', 'is', 'are', 'save', 'make', 'get', 'best', 'top',
    'your', 'my', 'this', 'that', 'and', 'or', 'by', 'from', 'space', 'time',
    'tips', 'hacks', 'tricks', 'tools', 'mac', 'macos', 'terminal', 'ai',
  ]);
  const words = idea
    .replace(/[^a-zA-Z0-9._-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w.toLowerCase()));
  // Only search GitHub when the prompt contains a specific CamelCase/product-like token (e.g. SpannerCG)
  const productTokens = words.filter((w) => /^[A-Z][a-z]+[A-Z]|[a-z][A-Z]|[0-9]/.test(w));
  if (productTokens.length === 0) return '';
  return productTokens.slice(0, 3).join(' ');
}

async function searchWithGeminiGoogleGrounding(idea) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_SEARCH_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text:
                `Search Google and summarize the verified, accurate technical facts for this YouTube Short topic: "${idea}". ` +
                `Include: what the tool/concept actually is, exact commands/install steps/features, and why it matters (6-10 concise bullet points).`,
            },
          ],
        },
      ],
      tools: [{ google_search: {} }],
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text)
    .filter(Boolean)
    .join('\n')
    .trim();
  return text ? `[Google Search via Gemini]\n${text}` : null;
}

async function searchWithSerper(idea) {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return null;

  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ q: idea, num: 5 }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const lines = (data.organic || [])
    .slice(0, 5)
    .map((r) => `- ${r.title} (${r.link}): ${r.snippet}`);
  return lines.length ? `[Google Search via Serper]\n${lines.join('\n')}` : null;
}

async function searchKeylessSources(idea) {
  const query = extractKeywords(idea);
  if (!query) return '';
  const sections = [];

  // 1. GitHub Repos + Top README excerpt (great for dev/AI tools like SpannerCG)
  try {
    const ghRes = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=3`,
      { headers: { 'User-Agent': 'shorts-pipeline' } }
    );
    if (ghRes.ok) {
      const gh = await ghRes.json();
      const items = gh.items || [];
      if (items.length > 0) {
        const repoLines = items.map(
          (r) => `- ${r.full_name} (★${r.stargazers_count}): ${r.description || 'No description'} — ${r.html_url}`
        );
        sections.push(`[GitHub Repositories for "${query}"]\n${repoLines.join('\n')}`);

        // Fetch top repo's README excerpt for concrete commands & facts
        const topRepo = items[0].full_name;
        const readmeRes = await fetch(`https://api.github.com/repos/${topRepo}/readme`, {
          headers: {
            'User-Agent': 'shorts-pipeline',
            Accept: 'application/vnd.github.raw+json',
          },
        });
        if (readmeRes.ok) {
          const readmeText = (await readmeRes.text())
            .replace(/!\[.*?\]\(.*?\)/g, '')
            .replace(/<[^>]+>/g, '')
            .slice(0, 2600)
            .trim();
          if (readmeText) {
            sections.push(`[Top Repo README: ${topRepo}]\n${readmeText}`);
          }
        }
      }
    }
  } catch {
    // ignore network errors
  }

  // 2. Hacker News stories (Algolia)
  try {
    const hnRes = await fetch(
      `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=3`
    );
    if (hnRes.ok) {
      const hn = await hnRes.json();
      const hits = (hn.hits || []).filter((h) => h.title);
      if (hits.length > 0) {
        sections.push(
          `[Hacker News Discussions]\n${hits.map((h) => `- ${h.title} (${h.url || 'HN'})`).join('\n')}`
        );
      }
    }
  } catch {
    // ignore
  }

  // 3. Wikipedia summary
  try {
    const wikiRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=2&namespace=0&format=json`
    );
    if (wikiRes.ok) {
      const wiki = await wikiRes.json();
      const titles = wiki?.[1] || [];
      const urls = wiki?.[3] || [];
      if (titles.length > 0) {
        sections.push(
          `[Wikipedia]\n${titles.map((t, i) => `- ${t}: ${urls[i] || ''}`).join('\n')}`
        );
      }
    }
  } catch {
    // ignore
  }

  return sections.join('\n\n');
}

export async function researchTopic(idea) {
  loadEnvFile();
  console.log(`[0/5 Research] Searching live web context & YouTube demand for "${idea}"...`);

  const demand = await analyzeTopicDemand(idea).catch(() => null);
  const demandBlock =
    demand && demand.suggestions.length > 0
      ? `[YouTube Search Demand & RPM]\n` +
        `- Demand Score: ${demand.demandScore}/10 | Estimated RPM: ${demand.rpmTier}\n` +
        `- Top Viewer Searches: ${demand.suggestions.slice(0, 8).join(' | ')}\n` +
        `- High-Intent Tags: ${demand.recommendedTags.slice(0, 10).join(', ')}`
      : '';

  const outliers = await findOutliers(idea, { days: 45, maxResults: 15, mode: 'any' }).catch(() => []);
  const outlierBlock =
    outliers.length > 0
      ? `[Proven US YouTube Outliers (Study Hook/Packaging — Never Copy)]\n` +
        outliers
          .slice(0, 5)
          .map((o) => `- (${o.outlierRatio}× subs, ${o.views.toLocaleString()} views) ${o.title}`)
          .join('\n')
      : '';

  // 1. Best: Native Google Search via Gemini API (if GEMINI_API_KEY is configured)
  const geminiResult = await searchWithGeminiGoogleGrounding(idea);
  if (geminiResult) {
    console.log('[0/5 Research] Grounded with Google Search (via Gemini) + YouTube Demand/Outliers.');
    return [geminiResult, demandBlock, outlierBlock].filter(Boolean).join('\n\n');
  }

  // 2. Serper Google Search (if SERPER_API_KEY is configured)
  const serperResult = await searchWithSerper(idea);
  if (serperResult) {
    console.log('[0/5 Research] Grounded with Google Search (via Serper) + YouTube Demand/Outliers.');
    return [serperResult, demandBlock, outlierBlock].filter(Boolean).join('\n\n');
  }

  // 3. Free zero-key fallback: GitHub README + Hacker News + Wikipedia
  const keyless = await searchKeylessSources(idea);
  if (keyless) {
    console.log('[0/5 Research] Grounded with GitHub README / HN / Wikipedia + YouTube Demand/Outliers.');
    return [keyless, demandBlock, outlierBlock].filter(Boolean).join('\n\n');
  }

  if (demandBlock || outlierBlock) {
    console.log('[0/5 Research] Grounded with YouTube Demand & Outliers.');
    return [demandBlock, outlierBlock].filter(Boolean).join('\n\n');
  }

  console.log('[0/5 Research] No external web results found — proceeding with model knowledge.');
  return '';
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const idea = process.argv.slice(2).join(' ').trim();
  if (!idea) {
    console.error('Usage: node pipeline/0_research.mjs "Your topic"');
    process.exit(1);
  }
  researchTopic(idea).then((out) => console.log('\n' + out));
}
