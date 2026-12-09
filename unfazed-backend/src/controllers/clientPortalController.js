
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
    res.status(500).json({
      message: "Could not load shared notes",
    });
  }
};

// Get appointments belonging to the logged-in client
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
    res.status(500).json({
      message: "Could not load appointments",
    });
  }
};

// Get messages for the logged-in client
const getClientMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      therapist_id: req.client.therapist_id,
      client_id: req.client._id,
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Get client messages error:", error);
    res.status(500).json({
      message: "Could not load messages",
    });
  }
};

// Send a message to the assigned therapist
const sendClientMessage = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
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
    res.status(500).json({
      message: "Could not send message",
    });
  }
};

// Get notifications for the logged-in client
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
    res.status(500).json({
      message: "Could not load notifications",
    });
  }
};

// Mark a client notification as read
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
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.status(200).json({
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    console.error("Mark client notification as read error:", error);
    res.status(500).json({
      message: "Could not update notification",
    });
  }
};

module.exports = {
  getSharedNotes,
  getClientAppointments,
  getClientMessages,
  sendClientMessage,
  getClientNotifications,
  markClientNotificationAsRead,
};
