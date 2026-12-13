
const IncidentUpdate = require("../models/IncidentUpdate");
const Incident = require("../models/Incident");
const Service = require("../models/Service");
const ServiceStatusHistory = require("../models/ServiceStatusHistory");

// Create an incident update
const createIncidentUpdate = async (req, res) => {
  try {
    const { message, status } = req.body;
    const { incidentId } = req.params;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Update message is required"
      });
    }

    const incident = await Incident.findById(incidentId);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found"
      });
    }

    const allowedStatuses = [
      "Investigating",
      "Identified",
      "Monitoring",
      "Resolved"
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident status"
      });
    }

    const update = await IncidentUpdate.create({
      incidentId,
      message: message.trim(),
      status: status || incident.status
    });

    if (status) {
      incident.status = status;

      if (status === "Resolved") {
        incident.resolvedAt = new Date();
      } else {
        incident.resolvedAt = null;
      }

      await incident.save();

      // Recalculate affected service statuses
      const serviceIds = incident.affectedServices;

      for (const serviceId of serviceIds) {
        const activeIncidents = await Incident.find({
          affectedServices: serviceId,
          status: { $ne: "Resolved" }
        });

        let serviceStatus = "Operational";

        if (activeIncidents.length > 0) {
          const severities = activeIncidents.map(
            (item) => item.severity
          );

          if (severities.includes("Critical")) {
            serviceStatus = "Major Outage";
          } else if (severities.includes("High")) {
            serviceStatus = "Partial Outage";
          } else {
            serviceStatus = "Degraded Performance";
          }
        }

        const service = await Service.findById(serviceId);

        if (!service) continue;

        // Record history only when the service status changes
        if (service.status !== serviceStatus) {
          service.status = serviceStatus;
          await service.save();

          await ServiceStatusHistory.create({
            service: service._id,
            status: serviceStatus
          });
        }
      }
    }

    res.status(201).json({
      success: true,
      message: "Incident update published successfully!",
      update
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get updates for an incident
const getIncidentUpdates = async (req, res) => {
  try {
    const updates = await IncidentUpdate.find({
      incidentId: req.params.incidentId
    }).sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: updates.length,
      updates
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createIncidentUpdate,
  getIncidentUpdates
};
