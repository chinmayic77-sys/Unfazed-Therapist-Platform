
const Appointment = require("../models/Appointment");
const Availability = require("../models/Availability");
const Client = require("../models/Client");

// Convert date string into local start and end of day
const getDayRange = (dateString) => {
  const parts = dateString.split("-").map(Number);

  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return null;
  }

  const [year, month, day] = parts;
  const start = new Date(year, month - 1, day);

  if (
    start.getFullYear() !== year ||
    start.getMonth() !== month - 1 ||
    start.getDate() !== day
  ) {
    return null;
  }

  const end = new Date(year, month - 1, day + 1);

  return { start, end };
};

// Validate HH:mm time format
const isValidTime = (time) => {
  return typeof time === "string" &&
    /^([01]\d|2[0-3]):([0-5]\d)$/.test(time);
};

// Check therapist availability
const checkAvailability = async (therapistId, dateString, startTime, endTime) => {
  const range = getDayRange(dateString);

  const dayOfWeek = range.start.getDay();

  const overrides = await Availability.find({
    therapist_id: therapistId,
    date_override: {
      $gte: range.start,
      $lt: range.end
    }
  });

  let availabilityRecords;

  if (overrides.length > 0) {
    availabilityRecords = overrides;
  } else {
    availabilityRecords = await Availability.find({
      therapist_id: therapistId,
      day_of_week: dayOfWeek,
      date_override: null
    });
  }

  // Preserve existing bookings if the therapist has not configured availability.
  if (availabilityRecords.length === 0) {
    return { allowed: true };
  }

  const availableSlots = availabilityRecords.filter(
    (slot) => slot.is_available
  );

  const fitsAvailableSlot = availableSlots.some(
    (slot) =>
      startTime >= slot.start_time &&
      endTime <= slot.end_time
  );

  return {
    allowed: fitsAvailableSlot,
    message: "The selected time is outside your available working hours."
  };
};

// Check overlapping appointments
const checkAppointmentConflict = async (
  therapistId,
  dateString,
  startTime,
  endTime,
  excludeId = null
) => {
  const range = getDayRange(dateString);

  const query = {
    therapist_id: therapistId,
    date: {
      $gte: range.start,
      $lt: range.end
    },
    status: "Scheduled",
    start_time: { $lt: endTime },
    end_time: { $gt: startTime }
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const conflict = await Appointment.findOne(query);

  return Boolean(conflict);
};

// Get all appointments
exports.getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      therapist_id: req.user.id
    })
      .populate("client_id", "name email")
      .sort({ date: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch appointments"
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
      notes
    } = req.body;

    if (!client_id || !title || !date || !start_time || !end_time) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const range = getDayRange(date);

    if (!range) {
      return res.status(400).json({
        message: "Invalid appointment date"
      });
    }

    if (!isValidTime(start_time) || !isValidTime(end_time)) {
      return res.status(400).json({
        message: "Please enter valid appointment times"
      });
    }

    if (end_time <= start_time) {
      return res.status(400).json({
        message: "End time must be later than start time"
      });
    }

    if (session_type && !["Online", "In-person"].includes(session_type)) {
      return res.status(400).json({
        message: "Invalid session type"
      });
    }

    const client = await Client.findOne({
      _id: client_id,
      therapist_id: req.user.id
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found"
      });
    }

    const availability = await checkAvailability(
      req.user.id,
      date,
      start_time,
      end_time
    );

    if (!availability.allowed) {
      return res.status(400).json({
        message: availability.message
      });
    }

    const hasConflict = await checkAppointmentConflict(
      req.user.id,
      date,
      start_time,
      end_time
    );

    if (hasConflict) {
      return res.status(409).json({
        message: "This time slot is already booked. Please choose another time."
      });
    }

    const appointment = await Appointment.create({
      therapist_id: req.user.id,
      client_id,
      title,
      date: range.start,
      start_time,
      end_time,
      session_type,
      notes
    });

    res.status(201).json({
      message: "Appointment created successfully",
      appointment
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create appointment",
      error: error.message
    });
  }
};

// Update appointment
exports.updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      therapist_id: req.user.id
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    const allowedFields = [
      "title",
      "date",
      "start_time",
      "end_time",
      "session_type",
      "status",
      "notes"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const nextDate = updates.date
      ? updates.date
      : appointment.date.toISOString().slice(0, 10);

    const nextStartTime = updates.start_time || appointment.start_time;
    const nextEndTime = updates.end_time || appointment.end_time;
    const nextStatus = updates.status || appointment.status;

    const range = getDayRange(nextDate);

    if (!range) {
      return res.status(400).json({
        message: "Invalid appointment date"
      });
    }

    if (!isValidTime(nextStartTime) || !isValidTime(nextEndTime)) {
      return res.status(400).json({
        message: "Please enter valid appointment times"
      });
    }

    if (nextEndTime <= nextStartTime) {
      return res.status(400).json({
        message: "End time must be later than start time"
      });
    }

    if (
      updates.session_type &&
      !["Online", "In-person"].includes(updates.session_type)
    ) {
      return res.status(400).json({
        message: "Invalid session type"
      });
    }

    if (
      updates.status &&
      !["Scheduled", "Completed", "Cancelled"].includes(updates.status)
    ) {
      return res.status(400).json({
        message: "Invalid appointment status"
      });
    }

    if (nextStatus === "Scheduled") {
      const availability = await checkAvailability(
        req.user.id,
        nextDate,
        nextStartTime,
        nextEndTime
      );

      if (!availability.allowed) {
        return res.status(400).json({
          message: availability.message
        });
      }

      const hasConflict = await checkAppointmentConflict(
        req.user.id,
        nextDate,
        nextStartTime,
        nextEndTime,
        appointment._id
      );

      if (hasConflict) {
        return res.status(409).json({
          message: "This time slot is already booked."
        });
      }
    }

    if (updates.date) {
      updates.date = range.start;
    }

    Object.assign(appointment, updates);

    await appointment.save();

    await appointment.populate("client_id", "name email");

    res.status(200).json({
      message: "Appointment updated successfully",
      appointment
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update appointment",
      error: error.message
    });
  }
};

// Delete appointment
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id
    });

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    res.status(200).json({
      message: "Appointment deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete appointment"
    });
  }
};
