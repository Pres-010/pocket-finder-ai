
import { researchMarket as mockResearchMarket } from '../providers/mockResearch.js';
import { researchMarket as tavilyResearchMarket } from '../providers/tavilyResearch.js';

import { scoreOpportunityFromEvidence } from './opportunityScorer.js';
import { discoverFromEvidence } from './discoveryEngine.js';
import { validateDiscovery } from './discoveryValidator.js';

function providerName() {
  return (
    process.env.RESEARCH_PROVIDER ||
    (process.env.DEMO_MODE === 'true' ? 'mock' : 'tavily')
  ).toLowerCase();
}

function clean(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

function createId(index) {
  return `opp-${Date.now()}-${index}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function selectSources(sourcePool, evidenceIds = []) {
  const selected = evidenceIds
    .map((id) => sourcePool[id - 1])
    .filter(Boolean);

  return selected.length ? selected : sourcePool.slice(0, 6);
}

async function buildOpportunity(opportunity, index, input, sourcePool) {
  const sources = selectSources(
    sourcePool,
    opportunity.evidenceIds
  );

  const focusTerms =
    Array.isArray(opportunity.focusTerms) &&
    opportunity.focusTerms.length
      ? opportunity.focusTerms
      : [opportunity.title, opportunity.problem];

  const productType =
    clean(opportunity.productType) ||
    input.productType ||
    'Digital product';

  const scored = scoreOpportunityFromEvidence({
    sources,
    input,
    focusTerms,
    productType
  });

  const evidenceCount = Object.values(scored.evidence)
    .filter((dimension) => dimension.evidenceCount > 0)
    .length;

  // Preserve evidence so the synthesis stage can use it later.
  const evidenceSources = sources.map((source) => ({
    title: source.title,
    url: source.url,
    type: source.type,
    publishedDate: source.publishedDate,
    finding: clean(source.content || '').slice(0, 360),
    content: clean(source.content || '').slice(0, 1800)
  }));

  const customer =
    clean(opportunity.targetCustomer) ||
    clean(input.targetCustomer) ||
    `people affected by ${input.market || 'this problem'}`;

  console.log(`7. OPPORTUNITY SCORED: ${opportunity.title}`);

  const builtOpportunity = {
    id: createId(index),

    title: clean(opportunity.title),

    description:
      clean(opportunity.hypothesis) ||
      `A potential opportunity addressing ${clean(opportunity.problem)}.`,

    problem: clean(opportunity.problem),

    productType,

    targetCustomer: customer,

    contextualExplanation:
      clean(opportunity.gap) ||
      clean(opportunity.problem),

    // Product synthesis happens later, only when requested.
    productPlan: null,
    synthesisStatus: 'not_synthesized',

    painPoint: clean(opportunity.problem),

    painFrequency: opportunity.evidenceIds?.length || 0,

    painSourceCount: sources.length,

    signals: [
      `${sources.length} source${sources.length === 1 ? '' : 's'} linked to this opportunity`,
      `${evidenceCount} scoring dimensions have direct evidence`,
      `${scored.overallConfidence} overall evidence confidence`,
      `AI discovery evidence relevance: ${
        opportunity.evidenceRelevance ?? 0
      }%`
    ],

    competitors: sources
      .filter(
        (source) =>
          source.type === 'product' ||
          source.type === 'review'
      )
      .slice(0, 3)
      .map((source) => source.title),

    gaps: opportunity.gap ? [clean(opportunity.gap)] : [],

    scores: scored.scores,
    scoreBreakdown: scored.scores,
    evidenceAnalysis: scored.evidence,
    score: scored.score,
    overallConfidence: scored.overallConfidence,

    // Keep detailed evidence internally for later product synthesis.

    // Keep the existing, lighter-weight sources field for the UI.
    sources: evidenceSources.map((source) => ({
      title: source.title,
      url: source.url,
      type: source.type,
      publishedDate: source.publishedDate,
      finding: source.finding
    })),

    evidenceIds: opportunity.evidenceIds || [],

    discoveryHypothesis: clean(opportunity.hypothesis) || null,
    whyNow: clean(opportunity.whyNow) || null,
    evidenceRelevance: opportunity.evidenceRelevance ?? 0,

    evidenceStatus:
      providerName() === 'mock' ? 'Demo evidence' : 'Live sources'
  };
  
  Object.defineProperties(builtOpportunity, {
    researchEvidence: {
      value: sources,
      enumerable: false,
      writable: false
    },

    researchInput: {
      value: input,
      enumerable: false,
      writable: false
    }
  });

  return builtOpportunity;
}

export async function discover(input) {
  console.log('1. DISCOVER START');

  const provider = providerName();
  console.log('2. PROVIDER:', provider);

  const result =
    provider === 'mock'
      ? {
          ...(await mockResearchMarket(input)),
          researchMeta: {
            provider: 'mock',
            sourceCount: 4
          }
        }
      : await tavilyResearchMarket(input);

  console.log('3. RESEARCH COMPLETE');

  const sourcePool =
    result.sources ||
    result.researchSources ||
    [];

  console.log('4. SOURCES:', sourcePool.length);

  const discovery = await discoverFromEvidence({
    sources: sourcePool,
    input
  });

  console.log('5. AI DISCOVERY COMPLETE');

  const validated = validateDiscovery({
    discovery,
    sources: sourcePool
  });

  console.log('6. VALIDATION COMPLETE');

  const opportunities = [];

  for (
    let index = 0;
    index < validated.opportunities.length;
    index++
  ) {
    const opportunity = validated.opportunities[index];

    opportunities.push(
      await buildOpportunity(
        opportunity,
        index,
        input,
        sourcePool
      )
    );
  }

  console.log(`8. OPPORTUNITIES BUILT: ${opportunities.length}`);

  return {
    opportunities,
    pains: validated.problems,

    researchMeta: {
      ...result.researchMeta,
      opportunitiesFound: opportunities.length,
      problemsFound: validated.problems.length,
      validation: validated.validation,
      discoveryMethod: 'AI evidence-grounded discovery',
      discoveryModel: 'openai/gpt-oss-120b via Groq',
      strategyMethod: 'Generated on demand during product synthesis'
    }
  };
}
