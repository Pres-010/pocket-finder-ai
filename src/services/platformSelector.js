const PLATFORMS = {
  claude: {
    name: 'Claude',
    provider: 'Anthropic'
  },

  chatgpt: {
    name: 'ChatGPT',
    provider: 'OpenAI'
  },

  google_ai_studio: {
    name: 'Google AI Studio',
    provider: 'Google'
  }
};

export function selectPlatforms(
  productClassification,
  deliverableClassification
) {
  if (!productClassification?.type) {
    throw new Error('Product classification is required.');
  }

  if (!Array.isArray(deliverableClassification?.deliverables)) {
    throw new Error('Deliverable classification is required.');
  }

  const productType = productClassification.type;
  const deliverables = deliverableClassification.deliverables;

  // Platform recommendation logic will go here.
  let recommendedPlatform = 'chatgpt';
let reason = 'A versatile option for product development and digital creation.';

if (
  productType === 'ebook' ||
  productType === 'digital_workbook' ||
  deliverables.includes('editable_document') ||
  deliverables.includes('pdf_document')
) {
  recommendedPlatform = 'claude';
  reason = 'Well suited to structured writing and document creation.';
}

if (
  productType === 'saas' ||
  productType === 'web_application' ||
  productType === 'mobile_application' ||
  deliverables.includes('source_code')
) {
  recommendedPlatform = 'google_ai_studio';
  reason = 'A suitable environment for AI-assisted application development and prototyping.';
}

return {
  recommendedPlatform,
  reason,
  availablePlatforms: Object.keys(PLATFORMS).map((key) => ({
    id: key,
    ...PLATFORMS[key]
  }))
};
}