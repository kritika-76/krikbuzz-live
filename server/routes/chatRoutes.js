import express from 'express';

import {
  sendMessage,
  getMessages,
} from '../controllers/chatController.js';

import { protect } from '../middleware/authMiddleware.js';
import { chatRateLimiter } from '../middleware/chatRateLimiter.js';

const router = express.Router();

// Get chat messages
router.get('/:id/chat', protect, getMessages);

// Send chat messages with rate limiting
router.post(
  '/:id/chat',
  protect,
  chatRateLimiter,
  sendMessage
);

export default router;