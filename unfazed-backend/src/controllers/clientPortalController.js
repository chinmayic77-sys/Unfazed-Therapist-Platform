
const Client = require("../models/Client");
const ClinicalNote = require("../models/ClinicalNote");
const Appointment = require("../models/Appointment");
const Message = require("../models/Message");
const Notification = require("../models/Notification");

// Get notes shared with the logged-in client
const getSharedNotes = async (req, res) => {
  try {
    const notes = await ClinicalNote.find({
      client_id: req.client._id,
      visibility: "Shared",
    })
      .select("title content visibility createdAt updatedAt")
      .sort({ createdAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    console.error("Get shared notes error:", error);
    res.status(500).json({ message: "Could not load shared notes" });
  }
};

// Get appointments
const getClientAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      client_id: req.client._id,
    })
      .select("title date start_time end_time session_type status notes")
      .sort({ date: 1 });

    res.status(200).json(appointments);
  } catch (error) {
    console.error("Get client appointments error:", error);
    res.status(500).json({ message: "Could not load appointments" });
  }
};

// Get messages
const getClientMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      therapist_id: req.client.therapist_id,
      client_id: req.client._id,
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Get client messages error:", error);
    res.status(500).json({ message: "Could not load messages" });
  }
};

// Send message
const sendClientMessage = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }

    const newMessage = await Message.create({
      therapist_id: req.client.therapist_id,
      client_id: req.client._id,
      sender: "Client",
      content: content.trim(),
    });

    res.status(201).json({
      message: "Message sent successfully",
      data: newMessage,
    });
  } catch (error) {
    console.error("Send client message error:", error);
    res.status(500).json({ message: "Could not send message" });
  }
};

// Get notifications
const getClientNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      therapist_id: req.client.therapist_id,
      $or: [
        { client_id: req.client._id },
        { client_id: null },
      ],
    }).sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    console.error("Get client notifications error:", error);
    res.status(500).json({ message: "Could not load notifications" });
  }
};

// Mark notification as read
const markClientNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist_id: req.client.therapist_id,
        $or: [
          { client_id: req.client._id },
          { client_id: null },
        ],
      },
      { client_is_read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.status(200).json({
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    console.error("Mark notification error:", error);
    res.status(500).json({ message: "Could not update notification" });
  }
};

// Get logged-in client's intake
const getClientIntake = async (req, res) => {
  try {
    const client = await Client.findById(req.client._id).select(
      "name email phone age gender emergency_contact_name emergency_contact_phone intake consent"
    );

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    res.status(200).json(client);
  } catch (error) {
    console.error("Get intake error:", error);
    res.status(500).json({ message: "Could not load intake form" });
  }
};

// Submit intake and consent by logged-in client
const submitClientIntake = async (req, res) => {
  try {
    const {
      age,
      gender,
      emergency_contact_name,
      emergency_contact_phone,
      reason_for_therapy,
      medical_history,
      previous_therapy,
      current_medications,
      consent_given,
    } = req.body;

    if (consent_given !== true) {
      return res.status(400).json({
        message: "Please provide consent before submitting the intake form",
      });
    }

    if (age !== undefined && age !== "" &&
        (!Number.isInteger(Number(age)) ||
         Number(age) < 1 || Number(age) > 120)) {
      return res.status(400).json({ message: "Please enter a valid age" });
    }

    const client = await Client.findById(req.client._id);

    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    if (age !== undefined && age !== "") client.age = Number(age);
    if (gender) client.gender = gender;

    client.emergency_contact_name = emergency_contact_name || "";
    client.emergency_contact_phone = emergency_contact_phone || "";

    client.intake = {
      reason_for_therapy: reason_for_therapy || "",
      medical_history: medical_history || "",
      previous_therapy: previous_therapy || "",
      current_medications: current_medications || "",
      completed: true,
    };

    client.consent = {
      given: true,
      consent_date: new Date(),
    };

    await client.save();

    res.status(200).json({
      message: "Intake form and consent submitted successfully",
    });
  } catch (error) {
    console.error("Submit intake error:", error);
    res.status(500).json({ message: "Could not submit intake form" });
  }
};

module.exports = {
  getSharedNotes,
  getClientAppointments,
  getClientMessages,
  sendClientMessage,
  getClientNotifications,
  markClientNotificationAsRead,
  getClientIntake,
  submitClientIntake,
};
