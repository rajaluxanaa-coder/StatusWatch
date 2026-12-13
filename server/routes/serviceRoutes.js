
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService
} = require("../controllers/serviceController");

// Public routes
router.get("/", getServices);
router.get("/:id", getServiceById);

// Protected admin routes
router.post("/", protect, createService);
router.put("/:id", protect, updateService);
router.delete("/:id", protect, deleteService);

module.exports = router;
