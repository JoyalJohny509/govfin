const admin = require('../config/firebase');
const pool = require('../config/db');

const verifyToken = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'No token provided' });

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken; // Firebase UID
    next();
  } catch (error) {
    res.status(403).json({ message: 'Unauthorized' });
  }
};

// Check if user is Admin [cite: 2]
const requireAdmin = async (req, res, next) => {
    const result = await pool.query('SELECT role FROM users WHERE user_id = $1', [req.user.uid]);
    if (result.rows.length > 0 && result.rows[0].role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admins only.' });
    }
};

module.exports = { verifyToken, requireAdmin };