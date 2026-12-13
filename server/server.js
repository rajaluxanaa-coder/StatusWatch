const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");

const incidentRoutes = require("./routes/incidentRoutes");
const incidentUpdateRoutes = require("./routes/incidentUpdateRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const serviceHistoryRoutes = require("./routes/serviceHistoryRoutes");
const uptimeRoutes = require("./routes/uptimeRoutes");

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);

app.use("/api/incidents", incidentRoutes);
app.use("/api/incident-updates", incidentUpdateRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/service-history", serviceHistoryRoutes);
app.use("/api/uptime", uptimeRoutes);


app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StatusWatch API is running successfully!"
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`StatusWatch server running on port ${PORT}`);
  });
};

startServer();
