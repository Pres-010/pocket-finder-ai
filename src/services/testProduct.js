import 'dotenv/config';
import { store } from './store.js';
import { synthesize } from './synthesis.js';
import { generateProductPrompts } from './promptGenerator.js';

async function testPromptGeneration() {
  try {
    const opportunity = [...store.opportunities.values()][0];

    if (!opportunity) {
      throw new Error('No opportunity found. Run research first.');
    }

    const product = await synthesize(opportunity);

    const result = generateProductPrompts({
      ...product,
      id: 'test-product-001'
    });

    console.log('\nPRODUCT:', result.productTitle);
    console.log('\nRECOMMENDATION:', result.recommendation);
    console.log('\nDELIVERABLES:', result.deliverables);

    for (const [platform, data] of Object.entries(result.prompts)) {
      console.log(`\n===== ${data.platform} =====`);
      console.log('Prompt length:', data.prompt.length);
    }

  } catch (error) {
    console.error('TEST FAILED:', error.message);
  }
}

testPromptGeneration();