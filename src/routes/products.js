
import { Router } from 'express';
import { synthesize } from '../services/synthesis.js';
import { store } from '../services/store.js';

const router = Router();

// Get archived products.
router.get('/archived', (_req, res) => {
  const products = [...store.products.values()]
    .filter(product => Boolean(product.archivedAt));

  res.json(products);
});

// Get active synthesized products.
router.get('/', (_req, res) => {
  const products = [...store.products.values()]
    .filter(product => !product.archivedAt);

  res.json(products);
});


// Get one product.
router.get('/:id', (req, res) => {
  const product = store.products.get(req.params.id);

  if (!product) {
    return res.status(404).json({
      error: 'Product not found'
    });
  }

  res.json(product);
});

// Synthesize a product from an opportunity.
router.post('/from-opportunity/:id', async (req, res, next) => {
  try {
    const opportunity = store.opportunities.get(req.params.id);

    if (!opportunity) {
      return res.status(404).json({
        error: 'Opportunity not found'
      });
    }

    // Reuse an existing synthesis instead of generating duplicates.
    if (opportunity.productPlan) {
      const existingProduct = [...store.products.values()].find(
        product => product.opportunityId === opportunity.id
      );

      if (existingProduct) {
        return res.json(existingProduct);
      }
    }

    const strategy = await synthesize(opportunity);

    const concept = {
      id: `prod-${Date.now()}`,
      opportunityId: opportunity.id,
      ...strategy,

      opportunity: {
        title: opportunity.title,
        problem: opportunity.problem,
        targetCustomer: opportunity.targetCustomer,
        productType: opportunity.productType,
        score: opportunity.score
      },

      createdAt: new Date().toISOString()
    };

    store.products.set(concept.id, concept);

    opportunity.productPlan = strategy;
    opportunity.synthesisStatus = 'synthesized';

    res.status(201).json(concept);
  } catch (error) {
    next(error);
  }
});

// Archive a product.
router.patch('/:id/archive', (req, res) => {
  const product = store.products.get(req.params.id);

  if (!product) {
    return res.status(404).json({
      error: 'Product not found'
    });
  }

  product.archivedAt = new Date().toISOString();

  res.json({
    message: 'Product archived successfully.',
    product
  });
});

// Restore a product.
router.patch('/:id/restore', (req, res) => {
  const product = store.products.get(req.params.id);

  if (!product) {
    return res.status(404).json({
      error: 'Product not found'
    });
  }

  delete product.archivedAt;

  res.json({
    message: 'Product restored successfully.',
    product
  });
});

// Permanently delete a product.
router.delete('/:id', (req, res) => {
  const product = store.products.get(req.params.id);

  if (!product) {
    return res.status(404).json({
      error: 'Product not found'
    });
  }

  store.products.delete(req.params.id);

  // Reset the originating opportunity if no other product remains.
  const opportunity = store.opportunities.get(product.opportunityId);

  if (opportunity) {
    const remainingProduct = [...store.products.values()].some(
      item => item.opportunityId === opportunity.id
    );

    if (!remainingProduct) {
      delete opportunity.productPlan;
      delete opportunity.synthesisStatus;
    }
  }

  res.json({
    message: 'Product permanently deleted.',
    id: req.params.id
  });
});

export default router;
