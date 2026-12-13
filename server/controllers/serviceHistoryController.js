
const ServiceStatusHistory = require("../models/ServiceStatusHistory");
const Service = require("../models/Service");

// Get status history for a service
const getServiceHistory = async (req, res) => {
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

    res.status(200).json({
      success: true,
      service: service.name,
      count: history.length,
      history
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getServiceHistory };
