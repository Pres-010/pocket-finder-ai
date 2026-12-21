import { Router } from 'express';
import { store } from '../services/store.js';

const router = Router();

// Get archived opportunities.
router.get('/archived', (_req, res) => {
  const opportunities = [...store.opportunities.values()]
    .filter(opportunity => Boolean(opportunity.archivedAt));

  res.json(opportunities);
});

// Get active opportunities.
router.get('/', (_req, res) => {
  const opportunities = [...store.opportunities.values()]
    .filter(opportunity => !opportunity.archivedAt)
    .sort((a, b) => b.score - a.score);

  res.json(opportunities);
});


// Get saved, active opportunities.
router.get('/saved/list', (_req, res) => {
  const opportunities = [...store.saved]
    .map(id => store.opportunities.get(id))
    .filter(opportunity => opportunity && !opportunity.archivedAt);

  res.json(opportunities);
});

// Get one opportunity.
router.get('/:id', (req, res) => {
  const opportunity = store.opportunities.get(req.params.id);

  if (!opportunity) {
    return res.status(404).json({
      error: 'Opportunity not found'
    });
  }

  res.json(opportunity);
});

// Save an opportunity.
router.post('/:id/save', (req, res) => {
  if (!store.opportunities.has(req.params.id)) {
    return res.status(404).json({
      error: 'Opportunity not found'
    });
  }

  store.saved.add(req.params.id);

  res.json({ saved: true });
});

// Unsave an opportunity.
router.delete('/:id/save', (req, res) => {
  store.saved.delete(req.params.id);

  res.json({ saved: false });
});

// Archive an opportunity.
router.patch('/:id/archive', (req, res) => {
  const opportunity = store.opportunities.get(req.params.id);

  if (!opportunity) {
    return res.status(404).json({
      error: 'Opportunity not found'
    });
  }

  opportunity.archivedAt = new Date().toISOString();

  res.json({
    message: 'Opportunity archived successfully.',
    opportunity
  });
});

// Restore an opportunity.
router.patch('/:id/restore', (req, res) => {
  const opportunity = store.opportunities.get(req.params.id);

  if (!opportunity) {
    return res.status(404).json({
      error: 'Opportunity not found'
    });
  }

  delete opportunity.archivedAt;

  res.json({
    message: 'Opportunity restored successfully.',
    opportunity
  });
});

// Permanently delete an opportunity.
router.delete('/:id', (req, res) => {
  const opportunity = store.opportunities.get(req.params.id);

  if (!opportunity) {
    return res.status(404).json({
      error: 'Opportunity not found'
    });
  }

  store.opportunities.delete(req.params.id);
  store.saved.delete(req.params.id);

  // Synthesized products are deliberately preserved.
  res.json({
    message: 'Opportunity permanently deleted.',
    id: req.params.id
  });
});

export default router;
