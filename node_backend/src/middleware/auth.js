const jwt = require('jsonwebtoken');

/**
 * Verifies the Bearer token in Authorization header.
 * Attaches decoded payload to req.user.
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    next();
  } catch {
    return res.status(403).json({ error: 'Invalid or expired token.' });
  }
};

/**
 * Allows only users with role "editor".
 * Must be used AFTER authenticateToken.
 */
const requireEditor = (req, res, next) => {
  if (req.user?.role !== 'editor') {
    return res.status(403).json({ error: 'Editor role required.' });
  }
  next();
};

module.exports = { authenticateToken, requireEditor };