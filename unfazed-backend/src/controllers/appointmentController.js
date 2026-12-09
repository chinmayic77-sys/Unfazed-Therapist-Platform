
const Appointment = require("../models/Appointment");
const Client = require("../models/Client");

// Get all appointments
exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      therapist_id: req.user.id,
    })
      .populate("client_id", "name email")
      .sort({ date: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch appointments",
    });
  }
};

// Create appointment
exports.addAppointment = async (req, res) => {
  try {
    const {
      client_id,
      title,
      date,
      start_time,
      end_time,
      session_type,
      notes,
    } = req.body;

    if (!client_id || !title || !date || !start_time || !end_time) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    // Check whether the client belongs to this therapist
    const client = await Client.findOne({
      _id: client_id,
      therapist_id: req.user.id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    const appointment = await Appointment.create({
      therapist_id: req.user.id,
      client_id,
      title,
      date,
      start_time,
      end_time,
      session_type,
      notes,
    });

    res.status(201).json({
      message: "Appointment created successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create appointment",
      error: error.message,
    });
  }
};

// Update appointment
exports.updateAppointment = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "date",
      "start_time",
      "end_time",
      "session_type",
      "status",
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const appointment = await Appointment.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist_id: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("client_id", "name email");

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    res.status(200).json({
      message: "Appointment updated successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update appointment",
    });
  }
};

// Delete appointment
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found",
      });
    }

    res.status(200).json({
      message: "Appointment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete appointment",
    });
  }
};
