const { query, queryGet, queryRun } = require("../db");
const { userUpdateSchema } = require("../utils/validators");

const getAllUsers = async (req, res) => {
  const users = await query("SELECT id, username, role, is_active FROM users");
  res.json(users);
};

const getUserById = async (req, res) => {
  const user = await queryGet("SELECT id, username, role, is_active FROM users WHERE id = ?", [req.params.id]);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
};

const updateUser = async (req, res) => {
  const data = userUpdateSchema.parse(req.body);
  const { id } = req.params;

  const user = await queryGet("SELECT * FROM users WHERE id = ?", [id]);
  if (!user) return res.status(404).json({ error: "User not found" });

  const role = data.role !== undefined ? data.role : user.role;
  const is_active = data.is_active !== undefined ? (data.is_active ? 1 : 0) : user.is_active;

  await queryRun(
    "UPDATE users SET role = ?, is_active = ? WHERE id = ?",
    [role, is_active, id]
  );

  res.json({ message: "User updated successfully" });
};

const deleteUser = async (req, res) => {
  const { id } = req.params;
  
  if (req.user.id == id) {
    return res.status(400).json({ error: "Cannot delete yourself" });
  }

  const user = await queryGet("SELECT * FROM users WHERE id = ?", [id]);
  if (!user) return res.status(404).json({ error: "User not found" });

  await queryRun("DELETE FROM users WHERE id = ?", [id]);
  
  res.json({ message: "User deleted successfully" });
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
};
