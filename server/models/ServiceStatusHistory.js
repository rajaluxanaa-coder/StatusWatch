
const mongoose = require("mongoose");

const serviceStatusHistorySchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true
    },

    status: {
      type: String,
      enum: [
        "Operational",
        "Degraded Performance",
        "Partial Outage",
        "Major Outage"
      ],
      required: true
    },

    recordedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "ServiceStatusHistory",
  serviceStatusHistorySchema
);
