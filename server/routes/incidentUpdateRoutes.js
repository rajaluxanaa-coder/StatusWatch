
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createIncidentUpdate,
  getIncidentUpdates
} = require("../controllers/incidentUpdateController");

// Public route: View incident timeline
router.get("/:incidentId", getIncidentUpdates);

// Protected route: Admin publishes an update
router.post("/:incidentId", protect, createIncidentUpdate);

module.exports = router;
