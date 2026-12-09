
const express = require("express");
const router = express.Router();

const {
  getNotifications,
  createNotification,
  markAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getNotifications);

router.post("/", authMiddleware, createNotification);

router.put("/:id/read", authMiddleware, markAsRead);

router.delete("/:id", authMiddleware, deleteNotification);

module.exports = router;
