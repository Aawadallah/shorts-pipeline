import { fileURLToPath } from 'node:url';

const HIGH_RPM_SIGNALS = [
  'ai', 'automation', 'claude', 'coding', 'developer', 'saas', 'api', 'remotion',
  'local', 'llm', 'pipeline', 'youtube', 'money', 'earn', 'monetize', 'workflow',
  'python', 'typescript', 'terminal', 'mac', 'productivity', 'freelance', 'agency',
  'tutorial', 'system', 'agent', 'mcp', 'ollama', 'whisper', 'open source',
];

const LOW_RPM_SIGNALS = [
  'prank', 'meme', 'funny', 'compilation', 'fails', 'gossip', 'reaction',
];

/**
 * Queries YouTube's public search-suggest endpoint (zero API key required)
 * to discover real viewer search demand & long-tail keyword opportunities.
 */
export async function fetchYouTubeAutocomplete(seedQuery) {
  const queries = [
    seedQuery,
    `how to ${seedQuery}`,
    `${seedQuery} tutorial`,
  ];

  const seen = new Set();
  const suggestions = [];

  for (const q of queries) {
    try {
      const url = `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, {
        headers: { 'User-Agent': 'shorts-pipeline/1.0' },
      });
      if (!res.ok) continue;
      const json = await res.json();
      const items = Array.isArray(json?.[1]) ? json[1] : [];
      for (const s of items) {
        const clean = String(s).trim();
        const key = clean.toLowerCase();
        if (clean && !seen.has(key)) {
          seen.add(key);
          suggestions.push(clean);
        }
      }
    } catch {
      // Ignore network hiccups gracefully
    }
  }

  return suggestions.slice(0, 18);
}

/**
 * Scores a topic's monetization & demand potential based on YouTube autocomplete
 * depth + high-RPM niche signals.
 */
export async function analyzeTopicDemand(topic) {
  const suggestions = await fetchYouTubeAutocomplete(topic);
  const lower = `${topic} ${suggestions.join(' ')}`.toLowerCase();

  const highMatches = HIGH_RPM_SIGNALS.filter((k) => lower.includes(k));
  const lowMatches = LOW_RPM_SIGNALS.filter((k) => lower.includes(k));

  const demandScore = Math.min(10, Math.round((suggestions.length / 15) * 10));
  const rpmScore = Math.max(
    1,
    Math.min(10, 4 + Math.min(6, highMatches.length) - lowMatches.length * 2)
  );
  const rpmTier = rpmScore >= 8 ? 'HIGH ($10–$25+ tech/finance band)' : rpmScore >= 5 ? 'MEDIUM' : 'LOW';

  const recommendedTags = Array.from(
    new Set(
      suggestions
        .map((s) => s.toLowerCase().replace(/[^a-z0-9\s+-]/g, '').trim())
        .filter((s) => s.length >= 4 && s.length <= 36)
    )
  ).slice(0, 12);

  return {
    topic,
    demandScore,
    rpmScore,
    rpmTier,
    highRpmSignals: highMatches.slice(0, 8),
    suggestions,
    recommendedTags,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const topic = process.argv.slice(2).join(' ').trim();
  if (!topic) {
    console.error('Usage: npm run niche -- "ai youtube automation"');
    process.exit(1);
  }
  analyzeTopicDemand(topic).then((res) => {
    console.log(`\n🔎 YouTube Demand & RPM Report for: "${res.topic}"`);
    console.log(`   Search Demand Score: ${res.demandScore}/10 (${res.suggestions.length} live YT autocomplete matches)`);
    console.log(`   Estimated RPM Tier:  ${res.rpmTier} (${res.rpmScore}/10)`);
    if (res.highRpmSignals.length) {
      console.log(`   High-RPM Signals:    ${res.highRpmSignals.join(', ')}`);
    }
    console.log('\n📈 Top Real Viewer Searches (YouTube Autocomplete):');
    res.suggestions.slice(0, 12).forEach((s, i) => console.log(`   ${String(i + 1).padStart(2, ' ')}. ${s}`));
    console.log('\n🏷️  Suggested Search Tags:');
    console.log('   ' + res.recommendedTags.join(', ') + '\n');
  });
}
