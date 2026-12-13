
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getIncidents,
  createIncident,
  updateIncident,
  deleteIncident
} = require("../controllers/incidentController");

// Public route
router.get("/", getIncidents);

// Protected admin routes
router.post("/", protect, createIncident);
router.put("/:id", protect, updateIncident);
router.delete("/:id", protect, deleteIncident);

module.exports = router;
