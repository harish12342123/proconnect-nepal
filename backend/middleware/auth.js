const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Checks the Authorization header for a valid token and loads the user
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'You need to be logged in to do that' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: 'This account no longer exists' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated. Contact support.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Your session has expired, please log in again' });
  }
};

// Usage: authorize('admin') or authorize('professional', 'admin')
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "You don't have permission to access this" });
    }
    next();
  };
};

module.exports = { protect, authorize };
