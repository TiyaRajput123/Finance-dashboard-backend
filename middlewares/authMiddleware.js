const jwt = require("jsonwebtoken");
const { queryGet } = require("../db");

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing or invalid token format" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user still exists and is active
    const user = await queryGet("SELECT id, username, role, is_active FROM users WHERE id = ?", [decoded.id]);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized: User no longer exists" });
    }
    if (!user.is_active) {
      return res.status(403).json({ error: "Forbidden: User account is inactive" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
};

const authorize = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: "Forbidden: Insufficient permissions",
        requiredRoles: allowedRoles,
        userRole: req.user ? req.user.role : null
      });
    }
    next();
  };
};

module.exports = {
  authenticate,
  authorize
};
