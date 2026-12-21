const DIGITAL_PRODUCT_TYPES = [
  'web_application',
  'mobile_application',
  'saas',
  'website',
  'digital_marketplace',
  'ebook',
  'online_course',
  'digital_workbook',
  'template',
  'software_tool',
  'other_digital'
];

export function classifyDigitalProduct(product) {
  if (!product || typeof product !== 'object') {
    throw new Error('A valid synthesized product is required.');
  }

  const assessment = product.solutionAssessment || {};
  const definition = product.productDefinition || {};

  const description = [
  assessment.selectedProduct,
  assessment.solution,
  assessment.whyThisProduct,
  definition.valueProposition,
  definition.coreJob,
  ...(definition.mustHaveCapabilities || [])
]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // Classification rules will go here.
  const rules = [
  {
  type: 'mobile_application',
  signals: [
    'mobile app',
    'mobile application',
    'mobile-app',
    'android app',
    'ios app',
    'react native',
    'expo managed workflow'
  ]
},
  {
    type: 'saas',
    signals: ['saas', 'subscription software', 'software as a service']
  },
  {
    type: 'web_application',
    signals: ['web app', 'web application', 'dashboard', 'management system']
  },
  {
    type: 'digital_marketplace',
    signals: ['digital marketplace', 'online marketplace', 'marketplace platform']
  },
  {
    type: 'ebook',
    signals: ['ebook', 'e-book', 'digital book']
  },
  {
    type: 'online_course',
    signals: ['online course', 'video course', 'digital course']
  },
  {
    type: 'digital_workbook',
    signals: ['digital workbook', 'interactive workbook']
  },
  {
    type: 'template',
    signals: ['digital template', 'notion template', 'spreadsheet template']
  },
  {
    type: 'software_tool',
    signals: ['software tool', 'developer tool', 'automation tool']
  },
  {
    type: 'website',
    signals: ['website', 'web site']
  }
];

for (const rule of rules) {
  const matchedSignal = rule.signals.find(
    (signal) => description.includes(signal)
  );

  if (matchedSignal) {
    return {
  type: rule.type,
  matchedSignal,
  confidence: 'MEDIUM',
  productTitle: product.opportunityTitle || 'Untitled product',
  description
};
  }
}

return {
  type: 'other_digital',
  matchedSignal: null,
  confidence: 'LOW'
};
}