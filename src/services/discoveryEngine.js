import { askGroq } from './groq.js';

function clean(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

function buildDiscoveryEvidence(sources) {
  return sources
    .slice(0, 6)
    .map((source, index) => ({
      id: index + 1,
      title: clean(source.title),
      url: source.url,
      type: source.type,
      content: clean(source.content).slice(0, 1400)
    }));
}

export async function discoverFromEvidence({ sources, input }) {

  const evidence = buildDiscoveryEvidence(sources);

  console.log(
    `DISCOVERY EVIDENCE: ${evidence.length} sources`
  );

  const result = await askGroq({
    system: `
You are PocketFinder's evidence-grounded market discovery engine.

Your job is to discover product opportunities ONLY from the research evidence provided by the user.

STRICT EVIDENCE RULES:

1. Treat the supplied evidence as the ONLY source of factual market knowledge.
2. Do NOT use your general knowledge to add market facts.
3. Do NOT invent statistics, market sizes, trends, competitors, customer behavior, geography, technology adoption, pricing, or product availability.
4. Do NOT assume that something is true simply because it is plausible.
5. Every important factual claim must be supported by at least one evidence ID.
6. If a claim cannot be supported by the supplied evidence, leave it out.
7. Distinguish clearly between:
   - observed evidence
   - reasonable interpretation
   - product hypothesis
8. A product opportunity is allowed to be a hypothesis, but the evidence supporting the underlying problem must be explicit.
9. Do not claim that a market is underserved unless the evidence supports that conclusion.
10. Do not claim that competitors do or do not exist unless the evidence supports it.
11. Do not invent a target customer beyond what the evidence identifies.
12. Do not invent geographic details.
13. Do not force opportunities into predefined categories.
14. Prefer fewer strong opportunities over many weak ones.
15. If evidence is insufficient, return an empty opportunities array.

For every opportunity:
- explain the underlying problem
- identify the customer supported by the evidence
- identify the proposed product type as a hypothesis
- provide evidence IDs
- explain the gap using only supported information
- separate evidence from interpretation

Return valid JSON only.

Return exactly this structure:

{
  "problems": [
    {
      "problem": "...",
      "customer": "...",
      "evidenceIds": [1],
      "reasoning": "Only explain what the cited evidence supports."
    }
  ],
  "opportunities": [
    {
      "title": "...",
      "problem": "...",
      "targetCustomer": "...",
      "productType": "...",
      "focusTerms": ["...", "..."],
      "evidenceIds": [1, 2],
      "whyNow": "Only include this if the evidence supports timing or urgency.",
      "gap": "Only describe a gap that is supported by the cited evidence.",
      "hypothesis": "Clearly describe what is being proposed rather than presenting it as an established fact."
    }
  ]
}
    `,

    user: JSON.stringify({
      researchInput: input,
      evidence
    }),

    temperature: 0.2,
    max_completion_tokens: 3000
  });

  return result;
}