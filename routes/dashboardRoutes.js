const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { authenticate, authorize } = require("../middlewares/authMiddleware");

// All routes require authentication
router.use(authenticate);

// roles accessing endpoints
const readerRoles = ["VIEWER", "ANALYST", "MANAGER", "ADMIN"];

router.get("/summary", authorize(readerRoles), dashboardController.getDashboardSummary);

module.exports = router;
