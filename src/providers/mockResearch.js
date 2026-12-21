export async function researchMarket(input) {
  const market = input.market;
  const source = (title, content, type = 'demo') => ({
    title,
    url: `https://example.com/${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    type,
    content,
    score: 0.8
  });

  const customer = input.targetCustomer || `people in ${market}`;

  const sources = [
    source(
      'Demo recurring workflow complaints',
      `${customer} report repetitive manual work, spreadsheet-heavy tasks, and time-consuming processes in ${market}. People want simpler ways to complete recurring work.`,
      'demo'
    ),
    source(
      'Demo fragmented tools discussion',
      `Users struggle with fragmented workflows and switching between several tools. Existing products solve parts of the problem but users still complain about disconnected steps and difficult setup.`,
      'demo'
    ),
    source(
      'Demo decision and comparison notes',
      `Customers spend time comparing options and making decisions because information is scattered. They want clearer recommendations, practical comparisons, and reliable guidance.`,
      'demo'
    ),
    source(
      'Demo pricing and competition notes',
      `Some customers pay for software, templates, subscriptions, and services related to ${market}. Free alternatives exist, while niche needs can remain underserved and broad products may be expensive or complex.`,
      'demo'
    )
  ];

  return { sources, opportunities: [] };
}
