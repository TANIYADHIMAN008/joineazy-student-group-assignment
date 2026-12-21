const jwt = require('jsonwebtoken');
exports.auth = (req, res, next) => {
  const h = req.headers.authorization || '';
  try {
    req.user = jwt.verify(h.replace('Bearer ', ''), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Please log in again' });
  }
};
exports.role = (r) => (req, res, next) =>
  req.user.role === r ? next() : res.status(403).json({ error: `${r} access only` });
