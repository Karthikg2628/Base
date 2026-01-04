const jwt = require('jsonwebtoken');
const db = require('../config/database');
const featureFlags = require('../config/featureFlags');

const JWT_SECRET = process.env.JWT_SECRET || 'sg-traders-jwt-secret-key-2024';

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, is_admin: user.is_admin },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Authentication middleware
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const user = db.prepare('SELECT id, email, name, is_admin FROM users WHERE id = ?').get(decoded.id);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }

  req.user = user;
  next();
};

// Optional authentication - doesn't fail if no token
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      const user = db.prepare('SELECT id, email, name, is_admin FROM users WHERE id = ?').get(decoded.id);
      if (user) {
        req.user = user;
      }
    }
  }
  next();
};

// Admin only middleware
const adminOnly = (req, res, next) => {
  if (!req.user || !req.user.is_admin) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Feature flag middleware
const requireFeature = (featureName) => {
  return (req, res, next) => {
    const isEnabled = featureFlags.get(featureName);
    if (!isEnabled) {
      return res.status(403).json({ 
        error: 'Feature not available',
        message: 'This feature is currently disabled'
      });
    }
    next();
  };
};

module.exports = {
  generateToken,
  verifyToken,
  authenticate,
  optionalAuth,
  adminOnly,
  requireFeature
};
