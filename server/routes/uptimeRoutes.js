
const express = require("express");
const router = express.Router();

const { getServiceUptime } = require("../controllers/uptimeController");

// Get uptime percentage for a service
router.get("/:serviceId", getServiceUptime);

module.exports = router;
