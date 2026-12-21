const DELIVERABLE_TYPES = [
  'web_application',
  'mobile_application',
  'source_code',
  'database_schema',
  'pdf_document',
  'editable_document',
  'presentation',
  'spreadsheet',
  'digital_assets',
  'project_documentation',
  'deployment_package'
];
export function classifyDeliverables(product, productClassification) {
  if (!product || typeof product !== 'object') {
    throw new Error('A valid synthesized product is required.');
  }

  if (!productClassification || !productClassification.type) {
    throw new Error('A valid product classification is required.');
  }

  const deliverables = [];

  // Deliverable selection logic will go here.
  const type = productClassification.type;

if (type === 'saas' || type === 'web_application') {
  deliverables.push(
    'web_application',
    'source_code',
    'database_schema',
    'project_documentation',
    'deployment_package'
  );
}

if (type === 'mobile_application') {
  deliverables.push(
    'mobile_application',
    'source_code',
    'database_schema',
    'project_documentation'
  );
}

if (type === 'ebook' || type === 'digital_workbook') {
  deliverables.push(
    'pdf_document',
    'editable_document'
  );
}

if (type === 'online_course') {
  deliverables.push(
    'presentation',
    'digital_assets',
    'project_documentation'
  );
}

if (type === 'template') {
  deliverables.push(
    'editable_document',
    'spreadsheet',
    'project_documentation'
  );
}

if (type === 'website' || type === 'digital_marketplace') {
  deliverables.push(
    'web_application',
    'source_code',
    'project_documentation',
    'deployment_package'
  );
}

if (type === 'software_tool') {
  deliverables.push(
    'source_code',
    'project_documentation'
  );
}

if (type === 'other_digital') {
  deliverables.push(
    'project_documentation'
  );
}

return {
  productType: type,
  deliverables: [...new Set(deliverables)]
};
}