
const mongoose = require("mongoose");

const incidentUpdateSchema = new mongoose.Schema(
  {
    incidentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
    },

    message: {
      type: String,
      required: [true, "Update message is required"],
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "Investigating",
        "Identified",
        "Monitoring",
        "Resolved",
      ],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "IncidentUpdate",
  incidentUpdateSchema
);
