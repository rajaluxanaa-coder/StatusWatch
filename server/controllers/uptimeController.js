
const Service = require("../models/Service");
const ServiceStatusHistory = require("../models/ServiceStatusHistory");

// Calculate service uptime percentage
const getServiceUptime = async (req, res) => {
  try {
    const { serviceId } = req.params;

    const service = await Service.findById(serviceId);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found."
      });
    }

    const history = await ServiceStatusHistory.find({
      service: serviceId
    }).sort({ recordedAt: 1 });

    if (history.length === 0) {
      return res.status(200).json({
        success: true,
        service: service.name,
        message: "Insufficient status history to calculate uptime.",
        uptimePercentage: null
      });
    }

    const now = new Date();
    const startTime = new Date(history[0].recordedAt);

    let operationalTime = 0;
    let totalTime = now - startTime;

    for (let i = 0; i < history.length; i++) {
      const currentTime = new Date(history[i].recordedAt);

      const nextTime =
        i + 1 < history.length
          ? new Date(history[i + 1].recordedAt)
          : now;

      const duration = nextTime - currentTime;

      if (history[i].status === "Operational") {
        operationalTime += duration;
      }
    }

    const uptimePercentage =
      totalTime > 0
        ? Number(((operationalTime / totalTime) * 100).toFixed(2))
        : null;

    res.status(200).json({
      success: true,
      service: service.name,
      totalTrackedTime: totalTime,
      operationalTime,
      uptimePercentage
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getServiceUptime };
