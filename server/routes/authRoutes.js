import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { signup, login } from '../controllers/authController.js';

const router = express.Router();

// Signup and login
router.post('/signup', signup);
router.post('/login', login);

// Get logged-in user
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    user: req.user,
  });
});

export default router;