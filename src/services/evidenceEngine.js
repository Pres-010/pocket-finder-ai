const DIMENSIONS = {
  demand: {
    label: 'Demand',
    positive: [
      ['growing demand', 3], ['increasing demand', 3], ['rising demand', 3],
      ['market growth', 2], ['demand for', 2], ['increasing interest', 2],
      ['more users', 2], ['adoption is increasing', 3], ['popular', 1], ['growth', 1]
    ],
    negative: [
      ['declining demand', 3], ['shrinking market', 3], ['low demand', 3],
      ['lack of demand', 3], ['decline in', 2]
    ]
  },
  pain: {
    label: 'Pain',
    positive: [
      ['pain point', 3], ['frustrat', 2], ['time-consuming', 3], ['time consuming', 3],
      ['manual process', 3], ['struggle', 2], ['complaint', 2], ['challenge', 2],
      ['difficult', 1], ['problem', 1], ['inefficient', 2], ['barrier', 2], ['lack of', 1]
    ],
    negative: [['easy to use', 2], ['no major issues', 3], ['satisfied', 2]]
  },
  willingnessToPay: {
    label: 'Willingness to Pay',
    positive: [
      ['willing to pay', 4], ['paid users', 3], ['paying customers', 4],
      ['subscription', 2], ['pricing', 2], ['price', 1], ['revenue', 2],
      ['budget', 2], ['purchased', 3], ['costs', 1]
    ],
    negative: [['free alternative', 2], ['free tool', 1], ['unwilling to pay', 4]]
  },
  competitionOpportunity: {
    label: 'Competition Opportunity',
    positive: [
      ['underserved', 4], ['unmet need', 4], ['unmet needs', 4], ['market gap', 3],
      ['gap in the market', 3], ['limited options', 3], ['few options', 3],
      ['fragmented', 2], ['lack of', 1], ['poorly served', 3]
    ],
    negative: [
      ['many competitors', 3], ['crowded market', 4], ['saturated', 4],
      ['dominant players', 3], ['established competitors', 3], ['highly competitive', 3],
      ['many alternatives', 2]
    ]
  },
  trend: {
    label: 'Trend',
    positive: [
      ['emerging', 3], ['rising', 2], ['increasing', 2], ['growing', 2],
      ['trend', 2], ['future', 1], ['2026', 2], ['forecast', 2], ['outlook', 2]
    ],
    negative: [['declining', 3], ['decline', 2], ['falling', 2], ['shrinking', 3]]
  }
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function clean(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

function phraseHits(text, phrases) {
  const lower = text.toLowerCase();
  return phrases
    .filter(([phrase]) => lower.includes(phrase))
    .map(([phrase, weight]) => ({ phrase, weight }));
}

function sourceQuality(source) {
  const url = String(source.url || '').toLowerCase();
  if (url.includes('g2.com') || url.includes('capterra.com')) return 1.1;
  if (url.includes('reddit.com') || url.includes('facebook.com')) return 0.9;
  if (url.includes('.gov') || url.includes('.edu')) return 1.15;
  return 1;
}

function confidenceLabel(evidenceCount, sourceCount, score) {
  const coverage = sourceCount ? evidenceCount / sourceCount : 0;
  if (evidenceCount >= 4 && coverage >= 0.35 && score >= 65) return 'High';
  if (evidenceCount >= 2 && coverage >= 0.18) return 'Medium';
  return 'Low';
}

function analyzeDimension(sources, dimension) {
  const config = DIMENSIONS[dimension];
  const evidence = [];
  let positiveWeight = 0;
  let negativeWeight = 0;

  for (const source of sources) {
    const text = clean(`${source.title} ${source.content}`);
    const positive = phraseHits(text, config.positive);
    const negative = phraseHits(text, config.negative);
    const posWeight = positive.reduce((sum, hit) => sum + hit.weight, 0);
    const negWeight = negative.reduce((sum, hit) => sum + hit.weight, 0);

    if (posWeight || negWeight) {
      positiveWeight += Math.min(posWeight, 6) * sourceQuality(source);
      negativeWeight += Math.min(negWeight, 6) * sourceQuality(source);
      evidence.push({
        title: source.title,
        url: source.url,
        type: source.type,
        finding: clean(source.content).slice(0, 300),
        supportingTerms: positive.map((x) => x.phrase),
        counterTerms: negative.map((x) => x.phrase)
      });
    }
  }

  const totalSources = sources.length;
  const evidenceSources = evidence.length;
  const coverage = totalSources ? evidenceSources / totalSources : 0;
  const sourceDiversity = new Set(evidence.map((item) => item.type)).size;
  const diversity = Math.min(1, sourceDiversity / 3);
  const maxExpected = Math.max(6, evidenceSources * 3.5);
  const intensity = Math.min(1, (positiveWeight + negativeWeight) / maxExpected);
  const balance = positiveWeight + negativeWeight > 0
    ? (positiveWeight - negativeWeight) / (positiveWeight + negativeWeight)
    : 0;

  let score = 28 + coverage * 32 + intensity * 20 + diversity * 10 + balance * 10;

  if (dimension === 'competitionOpportunity') {
    score = 55 + coverage * 20 + diversity * 10 + balance * 20;
  }

  score = clamp(score);

  return {
    score,
    confidence: confidenceLabel(evidenceSources, totalSources, score),
    evidenceCount: evidenceSources,
    supportingEvidence: evidence.filter((item) => item.supportingTerms.length),
    counterEvidence: evidence.filter((item) => item.counterTerms.length),
    method: 'Evidence-weighted heuristic using source coverage, signal strength, source diversity, and contradictory evidence.'
  };
}

function feasibilityScore(input, productType) {
  const type = String(productType || input.productType || '').toLowerCase();
  let score = 72;
  if (type.includes('template') || type.includes('digital resource')) score += 14;
  if (type.includes('micro-saas') || type.includes('saas')) score -= 12;
  if (type.includes('ai')) score -= 8;
  if (String(input.budget || '').toLowerCase().includes('low')) score -= type.includes('saas') ? 8 : 2;
  return clamp(score);
}

export function analyzeEvidence(sources, input, productType) {
  const result = {};
  for (const dimension of Object.keys(DIMENSIONS)) {
    result[dimension] = analyzeDimension(sources, dimension);
  }

  result.feasibility = {
    score: feasibilityScore(input, productType),
    confidence: 'Low',
    evidenceCount: 0,
    supportingEvidence: [],
    counterEvidence: [],
    method: 'Initial product-complexity hypothesis based on requested format, budget, and implementation complexity; validate separately.'
  };

  return result;
}

export function summarizeEvidence(evidence) {
  return Object.fromEntries(
    Object.entries(evidence).map(([key, value]) => [key, {
      score: value.score,
      confidence: value.confidence,
      evidenceCount: value.evidenceCount
    }])
  );
}
