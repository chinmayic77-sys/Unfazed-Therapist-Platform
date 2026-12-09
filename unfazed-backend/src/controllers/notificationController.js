
const Notification = require("../models/Notification");
const Client = require("../models/Client");

// Get all therapist notifications
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      therapist_id: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create notification for one client or all clients
const createNotification = async (req, res) => {
  try {
    const { title, message, type, related_id, client_id } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        message: "Title and message are required",
      });
    }

    // Check that the selected client belongs to this therapist
    if (client_id) {
      const client = await Client.findOne({
        _id: client_id,
        therapist_id: req.user.id,
      });

      if (!client) {
        return res.status(404).json({
          message: "Client not found",
        });
      }
    }

    const notification = await Notification.create({
      therapist_id: req.user.id,
      client_id: client_id || null,
      title,
      message,
      type: type || "General",
      related_id: related_id || null,
    });

    res.status(201).json({
      message: "Notification created successfully",
      data: notification,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark therapist notification as read
const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist_id: req.user.id,
      },
      { is_read: true },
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
    res.status(500).json({ message: error.message });
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.status(200).json({
      message: "Notification deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getNotifications,
  createNotification,
  markAsRead,
  deleteNotification,
};
