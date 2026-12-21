
const DIGITAL_CATEGORIES = new Set([
  'digital'
]);

const MARKETPLACE_CATEGORIES = new Set([
  'marketplace-platform'
]);

const EXCLUDED_CATEGORIES = new Set([
  'physical',
  'hybrid',
  'infrastructure-operations',
  'service'
]);

export function checkDigitalProductEligibility(product) {
  if (!product || typeof product !== 'object') {
    return {
      eligible: false,
      reason: 'A valid synthesized product is required.'
    };
  }

  const assessment = product.solutionAssessment || {};
  const definition = product.productDefinition || {};

  const category = String(
    assessment.productCategory || ''
  ).trim().toLowerCase();

  const solution = String(
    assessment.solution || ''
  ).trim();

  const productDescription = [
    solution,
    definition.valueProposition,
    definition.coreJob,
    ...(Array.isArray(definition.mustHaveCapabilities)
      ? definition.mustHaveCapabilities
      : [])
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (!category) {
    return {
      eligible: false,
      reason: 'The product category has not been established.'
    };
  }

  if (EXCLUDED_CATEGORIES.has(category)) {
    return {
      eligible: false,
      reason: `The product category "${category}" is outside the digital product generator's scope.`,
      category
    };
  }

  if (DIGITAL_CATEGORIES.has(category)) {
    return {
      eligible: true,
      reason: 'The product is classified as digital.',
      category
    };
  }

  if (MARKETPLACE_CATEGORIES.has(category)) {
    const digitalSignals = [
      'platform',
      'website',
      'web application',
      'mobile application',
      'software',
      'saas',
      'online marketplace',
      'digital marketplace'
    ];

    const isDigitalPlatform = digitalSignals.some(
      (signal) => productDescription.includes(signal)
    );

    if (!isDigitalPlatform) {
      return {
        eligible: false,
        reason: 'The marketplace does not have an established digital product deliverable.',
        category
      };
    }

    return {
      eligible: true,
      reason: 'The proposed marketplace is a digital platform.',
      category
    };
  }

  return {
    eligible: false,
    reason: `The product category "${category}" is not supported or requires further classification.`,
    category
  };
}
