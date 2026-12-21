
import { generateProductStrategy } from './productStrategist.js';

export async function synthesize(opportunity) {
  if (!opportunity || !opportunity.id) {
    throw new Error('A valid opportunity is required for product synthesis.');
  }

  const sources = Array.isArray(opportunity.researchEvidence)
    ? opportunity.researchEvidence
    : [];

  if (!sources.length) {
    throw new Error(
      'Original research evidence is missing for this opportunity.'
    );
  }

  const input = opportunity.researchInput || {
    market: opportunity.title,
    problem: opportunity.problem,
    productType: opportunity.productType,
    targetCustomer: opportunity.targetCustomer
  };

  const strategy = await generateProductStrategy({
    input,
    opportunity,
    sources
  });

  return {
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title,
    productType: opportunity.productType,
    targetCustomer: opportunity.targetCustomer,
    coreProblem: opportunity.problem,
    ...strategy
  };
}
