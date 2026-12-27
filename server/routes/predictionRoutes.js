
import express from 'express';
import {
  submitPrediction,
  getLeaderboard,
  getGlobalLeaderboard,
} from '../controllers/predictionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Global prediction leaderboard
router.get('/leaderboard/global', getGlobalLeaderboard);

// Submit a prediction
router.post('/:id/predictions', protect, submitPrediction);

// Get match prediction leaderboard
router.get('/:id/leaderboard', getLeaderboard);

export default router;
