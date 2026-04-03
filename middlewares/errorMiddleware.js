const { ZodError } = require("zod");

const errorMiddleware = (err, req, res, next) => {
  // Console logging for debugging purposes
  console.error(err);

  // Zod Validation Error Handling
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation error",
      details: err.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message
      }))
    });
  }

  // Handle SQLite constraint errors (e.g., UNIQUE constraint failed)
  if (err.code === "SQLITE_CONSTRAINT") {
    return res.status(400).json({
      error: "Constraint violation",
      message: err.message
    });
  }

  // Default server error
  res.status(500).json({
    error: "Internal Server Error",
    message: err.message || "An unexpected error occurred"
  });
};

module.exports = errorMiddleware;
