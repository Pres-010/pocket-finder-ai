import { checkDigitalProductEligibility } from './digitalProductEligibility.js';

import { classifyDigitalProduct } from './digitalProductClassifier.js';

import { classifyDeliverables } from './deliverableClassifier.js';

import { buildSharedProductContext, generatePlatformPrompts } from './platformPromptBuilder.js';

import { selectPlatforms } from './platformSelector.js';

export function preparePromptContext(product) {
  const eligibility = checkDigitalProductEligibility(product);

  if (!eligibility.eligible) {
    throw Object.assign(
      new Error(eligibility.reason),
      { status: 400 }
    );
  }

  const productClassification = classifyDigitalProduct(product);

  const deliverableClassification = classifyDeliverables(
    product,
    productClassification
  );

  return {
    eligibility,
    productClassification,
    deliverableClassification
  };
}

export function generateProductPrompts(product) {
  const classifications = preparePromptContext(product);

  const context = buildSharedProductContext(
    product,
    classifications
  );

  const platformSelection = selectPlatforms(
    classifications.productClassification,
    classifications.deliverableClassification
  );

  const prompts = generatePlatformPrompts(context);

  return {
    productId: product.id,
    productTitle: product.opportunityTitle,

    productType: classifications.productClassification.type,

    deliverables: classifications.deliverableClassification.deliverables,

    recommendation: platformSelection,

    prompts,

    generatedAt: new Date().toISOString()
  };
}