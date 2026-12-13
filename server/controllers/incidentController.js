
const mongoose = require("mongoose");
const Incident = require("../models/Incident");
const Service = require("../models/Service");
const ServiceStatusHistory = require("../models/ServiceStatusHistory");
const IncidentUpdate = require("../models/IncidentUpdate");

const VALID_SEVERITIES = ["Low", "Medium", "High", "Critical"];

const VALID_STATUSES = [
  "Investigating",
  "Identified",
  "Monitoring",
  "Resolved"
];

// Escape special characters in search text
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Automatically update affected service statuses
const updateServiceStatuses = async (serviceIds) => {
  const uniqueServiceIds = [
    ...new Set(serviceIds.map((id) => id.toString()))
  ];

  for (const serviceId of uniqueServiceIds) {
    const activeIncidents = await Incident.find({
      affectedServices: serviceId,
      status: { $ne: "Resolved" }
    });

    let status = "Operational";

    if (activeIncidents.length > 0) {
      const severities = activeIncidents.map(
        (incident) => incident.severity
      );

      if (severities.includes("Critical")) {
        status = "Major Outage";
      } else if (severities.includes("High")) {
        status = "Partial Outage";
      } else {
        status = "Degraded Performance";
      }
    }

    const service = await Service.findById(serviceId);

    if (!service) continue;

    if (service.status !== status) {
      service.status = status;
      await service.save();

      await ServiceStatusHistory.create({
        service: service._id,
        status
      });
    }
  }
};

// Get incidents with search and filters
const getIncidents = async (req, res) => {
  try {
    const { search, severity, status } = req.query;
    const filter = {};

    if (search !== undefined) {
      if (typeof search !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid search value."
        });
      }

      if (search.trim()) {
        filter.title = {
          $regex: escapeRegex(search.trim()),
          $options: "i"
        };
      }
    }

    if (severity) {
      if (!VALID_SEVERITIES.includes(severity)) {
        return res.status(400).json({
          success: false,
          message: "Invalid incident severity filter."
        });
      }

      filter.severity = severity;
    }

    if (status) {
      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid incident status filter."
        });
      }

      filter.status = status;
    }

    const incidents = await Incident.find(filter)
      .populate("affectedServices", "name status")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: incidents.length,
      incidents
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Create an incident
const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      severity,
      status,
      affectedServices
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      !severity ||
      !Array.isArray(affectedServices) ||
      affectedServices.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide title, description, severity, and affected services."
      });
    }

    if (!VALID_SEVERITIES.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident severity."
      });
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident status."
      });
    }

    for (const serviceId of affectedServices) {
      if (!mongoose.isValidObjectId(serviceId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid affected service ID."
        });
      }
    }

    const uniqueServiceIds = [
      ...new Set(affectedServices.map((id) => id.toString()))
    ];

    const existingServices = await Service.find({
      _id: { $in: uniqueServiceIds }
    });

    if (existingServices.length !== uniqueServiceIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more affected services do not exist."
      });
    }

    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      severity,
      status: status || "Investigating",
      affectedServices: uniqueServiceIds,
      ...(status === "Resolved" ? { resolvedAt: new Date() } : {})
    });

    // Create initial timeline entry
    await IncidentUpdate.create({
      incidentId: incident._id,
      message: "Incident created.",
      status: incident.status
    });

    // Recalculate affected service statuses
    await updateServiceStatuses(incident.affectedServices);

    res.status(201).json({
      success: true,
      message: "Incident created successfully!",
      incident
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update an incident
const updateIncident = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID."
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "severity",
      "status",
      "affectedServices"
    ];

    const fields = Object.keys(req.body || {});

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update."
      });
    }

    for (const field of fields) {
      if (!allowedFields.includes(field)) {
        return res.status(400).json({
          success: false,
          message: `Field '${field}' cannot be updated.`
        });
      }
    }

    const {
      title,
      description,
      severity,
      status,
      affectedServices
    } = req.body;

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Incident title cannot be empty."
        });
      }
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Incident description cannot be empty."
        });
      }
    }

    if (
      severity !== undefined &&
      !VALID_SEVERITIES.includes(severity)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident severity."
      });
    }

    if (
      status !== undefined &&
      !VALID_STATUSES.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident status."
      });
    }

    let validatedServiceIds;

    if (affectedServices !== undefined) {
      if (
        !Array.isArray(affectedServices) ||
        affectedServices.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message: "At least one affected service is required."
        });
      }

      for (const serviceId of affectedServices) {
        if (!mongoose.isValidObjectId(serviceId)) {
          return res.status(400).json({
            success: false,
            message: "Invalid affected service ID."
          });
        }
      }

      validatedServiceIds = [
        ...new Set(affectedServices.map((id) => id.toString()))
      ];

      const existingServices = await Service.find({
        _id: { $in: validatedServiceIds }
      });

      if (existingServices.length !== validatedServiceIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more affected services do not exist."
        });
      }
    }

    // Save old values before applying changes
    const previousStatus = incident.status;

    const oldServiceIds = incident.affectedServices.map(
      (id) => id.toString()
    );

    if (title !== undefined) {
      incident.title = title.trim();
    }

    if (description !== undefined) {
      incident.description = description.trim();
    }

    if (severity !== undefined) {
      incident.severity = severity;
    }

    if (status !== undefined) {
      incident.status = status;
    }

    if (validatedServiceIds !== undefined) {
      incident.affectedServices = validatedServiceIds;
    }

    if (incident.status === "Resolved" && !incident.resolvedAt) {
      incident.resolvedAt = new Date();
    } else if (incident.status !== "Resolved") {
      incident.resolvedAt = null;
    }

    await incident.save();

    // Record status changes in the incident timeline
    if (status !== undefined && status !== previousStatus) {
      await IncidentUpdate.create({
        incidentId: incident._id,
        message: `Incident status changed from ${previousStatus} to ${status}.`,
        status
      });
    }

    const newServiceIds = incident.affectedServices.map(
      (id) => id.toString()
    );

    // Recalculate both old and new affected services
    await updateServiceStatuses([
      ...new Set([...oldServiceIds, ...newServiceIds])
    ]);

    res.status(200).json({
      success: true,
      message: "Incident updated successfully!",
      incident
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete an incident and its timeline updates
const deleteIncident = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID."
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found."
      });
    }

    // Keep affected service IDs for status recalculation
    const affectedServices = incident.affectedServices;

    // Delete all timeline updates belonging to this incident
    await IncidentUpdate.deleteMany({
      incidentId: incident._id
    });

    // Delete the incident
    await incident.deleteOne();

    // Recalculate affected service statuses
    await updateServiceStatuses(affectedServices);

    res.status(200).json({
      success: true,
      message: "Incident and its timeline updates deleted successfully!"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  getIncidents,
  createIncident,
  updateIncident,
  deleteIncident
};
