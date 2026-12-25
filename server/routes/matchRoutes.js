import express from 'express';

import {
  getMatches,
  getMatchBalls,
  simulateMatch,
} from '../controllers/matchController.js';

import {
  protect,
  authorizeRoles,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getMatches);
router.get('/:id/balls', getMatchBalls);

// Admin-only route
router.post(
  '/:id/simulate',
  protect,
  authorizeRoles('admin'),
  simulateMatch
);

export default router;