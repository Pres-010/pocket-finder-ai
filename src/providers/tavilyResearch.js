import { analyzeEvidence, summarizeEvidence } from '../services/evidenceEngine.js';
const TAVILY_URL = 'https://api.tavily.com/search';

function cleanText(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

function sourceType(url = '') {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes('reddit.com')) return 'community';
    if (host.includes('producthunt.com')) return 'product';
    if (host.includes('g2.com') || host.includes('capterra.com')) return 'review';
    if (host.includes('google.com')) return 'search';
    return 'web';
  } catch {
    return 'web';
  }
}

function dedupe(results = []) {
  const seen = new Set();
  return results.filter((item) => {
    const key = item.url || item.title;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

async function tavilySearch(query, options = {}) {
  const apiKey = process.env.RESEARCH_API_KEY;
  if (!apiKey) {
    throw Object.assign(new Error('Missing RESEARCH_API_KEY. Add a Tavily API key to server/.env or use DEMO_MODE=true.'), { status: 503 });
  }

  const response = await fetch(TAVILY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: options.searchDepth || 'advanced',
      max_results: options.maxResults || 8,
      include_answer: true,
      include_raw_content: false,
      include_images: false
    })
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.detail || payload?.error || `Research provider returned HTTP ${response.status}`;
    throw Object.assign(new Error(message), { status: 502 });
  }

  return payload;
}

function buildQueries(input) {
  const market = input.market.trim();
  const customer = input.targetCustomer?.trim();
  const location = input.location?.trim();
  const audience = customer ? ` for ${customer}` : '';
  const geography = location ? ` ${location}` : '';

  return [
    `problems pain points unmet needs ${market}${audience}${geography}`,
    `people complaining about problems with ${market}${audience}${geography}`,
    `existing products tools services solving ${market} problems competitors`,
    `trends demand growth ${market}${geography}`,
    `willingness to pay pricing ${market} products customers`
  ];
}

export async function researchMarket(input) {
  const queries = buildQueries(input);
  const responses = [];
  for (const query of queries) {
    const result = await tavilySearch(query, { maxResults: 6 });
    responses.push({ query, result });
  }
  const sources = dedupe(
    responses.flatMap(({ query, result }) =>
      (result.results || []).map((item) => ({
        title: cleanText(item.title),
        url: item.url,
        content: cleanText(item.content || item.raw_content || ''),
        score: item.score,
        publishedDate: item.published_date || item.publishedDate || null,
        query,
        type: sourceType(item.url)
      }))
    )
  );
  if (!sources.length) throw Object.assign(new Error('The research provider returned no usable sources. Try a broader market description.'), { status: 502 });
  return {
    sources,
    opportunities: [],
    researchMeta: {
      provider: 'tavily', queries, sourceCount: sources.length, sourceTypes: [...new Set(sources.map((s) => s.type))],
      answerSummaries: responses.map(({ query, result }) => ({ query, answer: cleanText(result.answer || '') })).filter((item) => item.answer)
    }
  };
}
