
import { Router } from 'express';
import { store } from '../services/store.js';
import { checkDigitalProductEligibility } from '../services/digitalProductEligibility.js';
import { generateProductPrompts } from '../services/promptGenerator.js';

const router = Router();

// Check whether a synthesized product qualifies for prompt generation.
router.get('/:productId/eligibility', (req, res) => {
  const product = store.products.get(req.params.productId);

  if (!product) {
    return res.status(404).json({
      error: 'Synthesized product not found.'
    });
  }

  const eligibility = checkDigitalProductEligibility(product);

  res.json({
    productId: product.id,
    productTitle: product.opportunityTitle,
    eligibility
  });
});

// Generate platform-specific prompts for an eligible synthesized product.
router.post('/:productId/generate', (req, res, next) => {
  try {
    const product = store.products.get(req.params.productId);

    if (!product) {
      return res.status(404).json({
        error: 'Synthesized product not found.'
      });
    }

    const result = generateProductPrompts(product);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
