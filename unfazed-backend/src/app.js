
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const clientAuthRoutes = require("./routes/clientAuthRoutes");
const clientActivationRoutes = require("./routes/clientActivationRoutes");
const clientRoutes = require("./routes/clientRoutes");
const clientPortalRoutes = require("./routes/clientPortalRoutes");
const therapistRoutes = require("./routes/therapistRoutes");

const appointmentRoutes = require("./routes/appointmentRoutes");
const clinicalNoteRoutes = require("./routes/clinicalNoteRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const packageRoutes = require("./routes/packageRoutes");
const clientPackageRoutes = require("./routes/clientPackageRoutes");
const messageRoutes = require("./routes/messageRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication Routes
app.use("/api/auth", authRoutes);
app.use("/api/client-auth", clientAuthRoutes);
app.use("/api/client-activation", clientActivationRoutes);

// Client Routes
app.use("/api/clients", clientRoutes);
app.use("/api/client-portal", clientPortalRoutes);

// Therapist Profile Routes
app.use("/api/therapists", therapistRoutes);

// Therapist Module Routes
app.use("/api/appointments", appointmentRoutes);
app.use("/api/notes", clinicalNoteRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/client-packages", clientPackageRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/notifications", notificationRoutes);

// Backend Test Route
app.get("/", (req, res) => {
  res.send("Unfazed Backend is Running!");
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    message: "Something went wrong!",
  });
});

module.exports = app;
