const OUT_OF_SCOPE_PATTERNS = [
  /^(what|who|where|when|why|how)\s+(is|are|was|were)\s+(the\s+)?(capital|president|population|distance|weather|time)\b/i,
  /^(tell|teach)\s+me\s+(a joke|a story|a poem|a riddle)\b/i,
  /\bwrite\s+(me\s+)?(a poem|a song|fiction|a story)\b/i,
  /\bsolve\s+(this|the)\s+(math|equation|homework)\b/i,
  /^(translate|define|calculate|convert)\b/i
];

const BUSINESS_TERMS = [
  'market','customer','business','product','service','industry','users','buyers','clients',
  'problem','pain','demand','pricing','competitor','competition','niche','audience','startup',
  'software','saas','tool','app','platform','retail','restaurant','real estate','education',
  'health','finance','marketing','student','developer','creator','freelancer','agency','shop',
  'farmer','hotel','tourism','transport','property','tenant','landlord','seller','buyer'
];

function clean(value='') { return String(value).replace(/\s+/g,' ').trim(); }

function looksLikeOutOfScope(text='') {
  return OUT_OF_SCOPE_PATTERNS.some((pattern) => pattern.test(clean(text)));
}

function tokenCount(text='') {
  return clean(text).split(/\s+/).filter(Boolean).length;
}

function hasBusinessContext(input) {
  const text = Object.values(input).filter(Boolean).join(' ').toLowerCase();
  return BUSINESS_TERMS.some((term) => text.includes(term));
}

export function validateResearchInput(input) {
  const market = clean(input.market);
  const targetCustomer = clean(input.targetCustomer);

  if (!market || market.length < 3) {
    return { status:'invalid', field:'market', message:'Enter a market, problem area, or audience with at least 3 characters.' };
  }

  if (looksLikeOutOfScope(market) && !hasBusinessContext(input)) {
    return {
      status:'out_of_scope',
      field:'market',
      message:'PocketFinder focuses on discovering and validating digital-product opportunities. Try entering a market, customer group, business problem, or niche.'
    };
  }

  if (targetCustomer) {
    const vagueSingleToken = tokenCount(targetCustomer) === 1 && targetCustomer.length <= 12 && !BUSINESS_TERMS.some((term) => targetCustomer.toLowerCase().includes(term));
    if (vagueSingleToken) {
      return {
        status:'needs_clarification',
        field:'targetCustomer',
        value:targetCustomer,
        message:`I’m not sure what “${targetCustomer}” refers to as a target customer. Describe who or what it means, or give a little context.`,
        suggestions:['customer group','profession or role','organization or community','local term / brand / name']
      };
    }
  }

  return { status:'ok' };
}
