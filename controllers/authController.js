const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { queryGet, queryRun } = require("../db");
const { registerSchema, loginSchema } = require("../utils/validators");

const register = async (req, res) => {
  const data = registerSchema.parse(req.body);
  
  const existingUser = await queryGet("SELECT id FROM users WHERE username = ?", [data.username]);
  if (existingUser) {
    return res.status(400).json({ error: "Username already exists" });
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const role = data.role || "VIEWER";
  
  const result = await queryRun(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
    [data.username, hashedPassword, role]
  );

  res.status(201).json({ 
    message: "User registered successfully", 
    userId: result.lastID 
  });
};

const login = async (req, res) => {
  const data = loginSchema.parse(req.body);

  const user = await queryGet("SELECT * FROM users WHERE username = ?", [data.username]);
  if (!user || !user.is_active) {
    return res.status(401).json({ error: "Invalid credentials or inactive user" });
  }

  const validPassword = await bcrypt.compare(data.password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role }, 
    process.env.JWT_SECRET, 
    { expiresIn: "1d" }
  );

  res.json({
    message: "Login successful",
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role
    }
  });
};

module.exports = {
  register,
  login
};
