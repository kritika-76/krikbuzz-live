
import express from 'express';

import {
  getMatches,
  getMatchBalls,
} from '../controllers/matchController.js';

const router = express.Router();

// Get all matches
router.get('/', getMatches);

// Get ball history for a specific match
router.get('/:id/balls', getMatchBalls);

export default router;
