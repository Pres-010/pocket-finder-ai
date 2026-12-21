function clean(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

function tokenize(text = '') {
  return new Set(
    clean(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2)
  );
}

function overlap(a, b) {
  let count = 0;

  for (const word of a) {
    if (b.has(word)) count++;
  }

  return count;
}

function sourceText(source) {
  return clean(`${source.title || ''} ${source.content || ''}`);
}

function validateEvidenceIds(ids, sources) {
  if (!Array.isArray(ids)) return [];

  return [
    ...new Set(
      ids.filter(
        id =>
          Number.isInteger(id) &&
          id >= 1 &&
          id <= sources.length
      )
    )
  ];
}

function evidenceRelevance(item, sources) {
  const evidenceIds = validateEvidenceIds(
    item.evidenceIds,
    sources
  );

  if (!evidenceIds.length) {
    return {
      evidenceIds: [],
      relevance: 0
    };
  }

  const opportunityWords = tokenize(
    `${item.problem || ''} ${item.title || ''} ${item.gap || ''}`
  );

  let totalOverlap = 0;

  for (const id of evidenceIds) {
    const source = sources[id - 1];

    if (!source) continue;

    totalOverlap += overlap(
      opportunityWords,
      tokenize(sourceText(source))
    );
  }

  const relevance = Math.min(
    100,
    Math.round(
      (totalOverlap /
        Math.max(1, opportunityWords.size)) *
        100
    )
  );

  return {
    evidenceIds,
    relevance
  };
}

export function validateDiscovery({ discovery, sources }) {
  const problems = Array.isArray(discovery?.problems)
    ? discovery.problems
    : [];

  const opportunities = Array.isArray(discovery?.opportunities)
    ? discovery.opportunities
    : [];

  const validProblems = problems
    .filter(problem =>
      clean(problem.problem) &&
      clean(problem.customer)
    )
    .map(problem => {
      const evidence = evidenceRelevance(
        problem,
        sources
      );

      return {
        ...problem,
        evidenceIds: evidence.evidenceIds,
        evidenceRelevance: evidence.relevance
      };
    })
    .filter(problem => problem.evidenceIds.length > 0);

  const validOpportunities = opportunities
    .filter(opportunity =>
      clean(opportunity.title) &&
      clean(opportunity.problem) &&
      clean(opportunity.targetCustomer) &&
      clean(opportunity.productType)
    )
    .map(opportunity => {
      const evidence = evidenceRelevance(
        opportunity,
        sources
      );

      return {
        ...opportunity,
        evidenceIds: evidence.evidenceIds,
        evidenceRelevance: evidence.relevance
      };
    })
    .filter(opportunity => {
      return (
        opportunity.evidenceIds.length > 0 &&
        opportunity.evidenceRelevance >= 10
      );
    });

  return {
    problems: validProblems,
    opportunities: validOpportunities,
    validation: {
      originalProblemCount: problems.length,
      validProblemCount: validProblems.length,
      originalOpportunityCount: opportunities.length,
      validOpportunityCount: validOpportunities.length,
      rejectedOpportunities:
        opportunities.length -
        validOpportunities.length
    }
  };
}