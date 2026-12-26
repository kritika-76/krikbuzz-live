
import express from 'express';
import { askMatch } from '../controllers/askController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:id/ask', protect, askMatch);

export default router;
