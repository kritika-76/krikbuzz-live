
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Generate JWT token
const generateToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Remove sensitive information before sending user data
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/signup
export const signup = async (req, res) => {
  try {
  const { name, email, password } = req.body;

// Validate required fields
if (!name || !email || !password) {
  return res.status(400).json({
    message: 'Name, email and password are required',
  });
}

// Validate input types
if (
  typeof name !== 'string' ||
  typeof email !== 'string' ||
  typeof password !== 'string'
) {
  return res.status(400).json({
    message: 'Name, email and password must be valid strings',
  });
}

const normalizedName = name.trim();
const normalizedEmail = email.trim().toLowerCase();

if (!normalizedName) {
  return res.status(400).json({
    message: 'Name cannot be empty',
  });
}

if (normalizedName.length > 80) {
  return res.status(400).json({
    message: 'Name cannot exceed 80 characters',
  });
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
    message: 'Please enter a valid email address',
  });
}

if (password.length < 8) {
  return res.status(400).json({
    message: 'Password must be at least 8 characters long',
  });
}

    // Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }

    // Create user with fan role.
    // Never accept admin role from public signup.
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password,
      role: 'fan',
    });

    const token = generateToken(user);

    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    // Handle duplicate email race condition
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }

    console.error('Signup error:', error.message);

    return res.status(500).json({
      message: 'Unable to create account',
    });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        message: 'Invalid email or password',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Password is excluded by default in the User model
    const user = await User.findOne({
      email: normalizedEmail,
    }).select('+password');

    // Use the same response for unknown email and wrong password
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(500).json({
      message: 'Unable to log in',
    });
  }
};
