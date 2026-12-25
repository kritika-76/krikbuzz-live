import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Verify JWT and identify the logged-in user
export const protect = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not configured');
}
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Authentication required. Please provide a valid token.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user from database
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: 'User no longer exists. Please log in again.',
      });
    }

    // Attach user information to request
   req.user = {
   _id: user._id,
   id: user._id,
   name: user.name,
   email: user.email,
   role: user.role,
   };

    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Invalid or expired token. Please log in again.',
    });
  }
};

// Allow only specified roles
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'You do not have permission to access this resource.',
      });
    }

    next();
  };
};