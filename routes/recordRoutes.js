const express = require("express");
const router = express.Router();
const recordController = require("../controllers/recordController");
const { authenticate, authorize } = require("../middlewares/authMiddleware");

// All record routes require authentication
router.use(authenticate);

// roles accessing endpoints
const readerRoles = ["ANALYST", "MANAGER", "ADMIN"];
const writerRoles = ["MANAGER", "ADMIN"];

router.get("/", authorize(readerRoles), recordController.getRecords);
router.get("/:id", authorize(readerRoles), recordController.getRecordById);

router.post("/", authorize(writerRoles), recordController.createRecord);
router.put("/:id", authorize(writerRoles), recordController.updateRecord);
router.delete("/:id", authorize(writerRoles), recordController.deleteRecord);

module.exports = router;
