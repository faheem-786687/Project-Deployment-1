const jwt = require('jsonwebtoken');
const config = require('../config/env');
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentication required.' });
  try { req.user = jwt.verify(token, config.jwtSecret); next(); }
  catch { return res.status(401).json({ message: 'Session expired or invalid. Please sign in again.' }); }
}
function authorize(...roles) {
  return (req, res, next) => roles.includes(req.user.role)
    ? next() : res.status(403).json({ message: 'You do not have permission to perform this action.' });
}
module.exports = { authenticate, authorize };
