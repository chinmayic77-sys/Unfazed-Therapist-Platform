
const express = require("express");
const router = express.Router();

const {
  getMessages,
  sendMessage,
  deleteMessage,
} = require("../controllers/messageController");

const authMiddleware = require("../middleware/authMiddleware");

// Get messages for a client
router.get("/:clientId", authMiddleware, getMessages);

// Send a message to a client
router.post("/:clientId", authMiddleware, sendMessage);

// Delete a message
router.delete("/:id", authMiddleware, deleteMessage);

module.exports = router;
