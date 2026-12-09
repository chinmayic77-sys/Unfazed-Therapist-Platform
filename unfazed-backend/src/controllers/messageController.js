
const Message = require("../models/Message");
const Client = require("../models/Client");

// Get messages for a selected client
const getMessages = async (req, res) => {
  try {
    const { clientId } = req.params;

    const client = await Client.findOne({
      _id: clientId,
      therapist_id: req.user.id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    const messages = await Message.find({
      therapist_id: req.user.id,
      client_id: clientId,
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Send a message
const sendMessage = async (req, res) => {
  try {
    const { clientId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
    }

    const client = await Client.findOne({
      _id: clientId,
      therapist_id: req.user.id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    const newMessage = await Message.create({
      therapist_id: req.user.id,
      client_id: clientId,
      sender: "Therapist",
      content: content.trim(),
    });

    res.status(201).json({
      message: "Message sent successfully",
      data: newMessage,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete a message
const deleteMessage = async (req, res) => {
  try {
    const deletedMessage = await Message.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
      sender: "Therapist",
    });

    if (!deletedMessage) {
      return res.status(404).json({
        message: "Message not found",
      });
    }

    res.status(200).json({
      message: "Message deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  deleteMessage,
};
