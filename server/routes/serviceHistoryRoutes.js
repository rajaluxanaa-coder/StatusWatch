
const express = require("express");
const router = express.Router();

const { getServiceHistory } = require("../controllers/serviceHistoryController");

// Get status history for a service
router.get("/:serviceId", getServiceHistory);

module.exports = router;
