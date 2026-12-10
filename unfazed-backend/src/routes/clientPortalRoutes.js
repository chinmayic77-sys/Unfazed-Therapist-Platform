
const express = require("express");
const router = express.Router();

const clientAuthMiddleware = require("../middleware/clientAuthMiddleware");

const {
  getSharedNotes,
  getClientAppointments,
  getClientMessages,
  sendClientMessage,
  getClientNotifications,
  markClientNotificationAsRead,
  getClientIntake,
  submitClientIntake,
} = require("../controllers/clientPortalController");

const {
  getMyPackages,
} = require("../controllers/clientPackageController");

// Client intake form
router.get("/intake", clientAuthMiddleware, getClientIntake);
router.put("/intake", clientAuthMiddleware, submitClientIntake);

// Shared Notes
router.get("/shared-notes", clientAuthMiddleware, getSharedNotes);

// Client Appointments
router.get("/appointments", clientAuthMiddleware, getClientAppointments);

// Client Packages
router.get("/packages", clientAuthMiddleware, getMyPackages);

// Client Messages
router.get("/messages", clientAuthMiddleware, getClientMessages);
router.post("/messages", clientAuthMiddleware, sendClientMessage);

// Client Notifications
router.get("/notifications", clientAuthMiddleware, getClientNotifications);
router.put(
  "/notifications/:id/read",
  clientAuthMiddleware,
  markClientNotificationAsRead
);

module.exports = router;
