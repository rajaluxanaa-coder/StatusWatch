
const Service = require("../models/Service");
const ServiceStatusHistory = require("../models/ServiceStatusHistory");

// 1. Create a new service
const createService = async (req, res) => {
  try {
    const { name, description, category } = req.body;

    if (!name || !description || !category) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, description, and category."
      });
    }

    const service = await Service.create({
      name,
      description,
      category
    });

    // Record the initial service status
    await ServiceStatusHistory.create({
      service: service._id,
      status: service.status
    });

    res.status(201).json({
      success: true,
      message: "Service created successfully!",
      service
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. Get all services
const getServices = async (req, res) => {
  try {
    const services = await Service.find();

    res.status(200).json({
      success: true,
      count: services.length,
      services
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. Get one service by ID
const getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found."
      });
    }

    res.status(200).json({
      success: true,
      service
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Invalid service ID or server error."
    });
  }
};

// 4. Update a service
const updateService = async (req, res) => {
  try {
    const { name, description, category, status } = req.body;

    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found."
      });
    }

    const oldStatus = service.status;

    if (name !== undefined) service.name = name;
    if (description !== undefined) service.description = description;
    if (category !== undefined) service.category = category;
    if (status !== undefined) service.status = status;

    await service.save();

    // Record history only if the status changes
    if (oldStatus !== service.status) {
      await ServiceStatusHistory.create({
        service: service._id,
        status: service.status
      });
    }

    res.status(200).json({
      success: true,
      message: "Service updated successfully!",
      service
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 5. Delete a service
const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found."
      });
    }

    // Delete the service's status history
    await ServiceStatusHistory.deleteMany({
      service: service._id
    });

    await service.deleteOne();

    res.status(200).json({
      success: true,
      message: "Service deleted successfully!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createService,
  getServices,
  getServiceById,
  updateService,
  deleteService
};
