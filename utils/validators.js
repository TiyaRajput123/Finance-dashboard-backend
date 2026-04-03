const { z } = require("zod");

const registerSchema = z.object({
  username: z.string().min(3).max(50),
  password: z.string().min(6),
  role: z.enum(["VIEWER", "ANALYST", "MANAGER", "ADMIN"]).optional()
});

const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string()
});

const userUpdateSchema = z.object({
  role: z.enum(["VIEWER", "ANALYST", "MANAGER", "ADMIN"]).optional(),
  is_active: z.boolean().optional()
});

const recordSchema = z.object({
  amount: z.number().positive(),
  type: z.enum(["INCOME", "EXPENSE"]),
  category: z.string().min(1),
  date: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" }),
  notes: z.string().optional()
});

const recordUpdateSchema = recordSchema.partial();

module.exports = {
  registerSchema,
  loginSchema,
  userUpdateSchema,
  recordSchema,
  recordUpdateSchema
};
