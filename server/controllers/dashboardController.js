
const Service = require("../models/Service");
const Incident = require("../models/Incident");

const getDashboardStats = async (req, res) => {
  try {
    const totalServices = await Service.countDocuments();

    const operationalServices = await Service.countDocuments({
      status: "Operational"
    });

    const affectedServices = totalServices - operationalServices;

    const activeIncidents = await Incident.countDocuments({
      status: { $ne: "Resolved" }
    });

    const resolvedIncidents = await Incident.countDocuments({
      status: "Resolved"
    });

    res.status(200).json({
      success: true,
      stats: {
        totalServices,
        operationalServices,
        affectedServices,
        activeIncidents,
        resolvedIncidents
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getDashboardStats };
