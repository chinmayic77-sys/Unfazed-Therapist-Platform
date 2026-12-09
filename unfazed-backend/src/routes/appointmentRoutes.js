
const express = require("express");
const router = express.Router();

const {
  getAppointments,
  addAppointment,
  updateAppointment,
  deleteAppointment,
} = require("../controllers/appointmentController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all appointments
router.get("/", authMiddleware, getAppointments);

// Add appointment
router.post("/", authMiddleware, addAppointment);

// Update appointment
router.put("/:id", authMiddleware, updateAppointment);

// Delete appointment
router.delete("/:id", authMiddleware, deleteAppointment);

module.exports = router;
