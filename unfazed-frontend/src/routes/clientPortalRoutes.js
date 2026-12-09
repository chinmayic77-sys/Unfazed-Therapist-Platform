
const express = require("express");
const router = express.Router();

const clientAuthMiddleware = require("../middleware/clientAuthMiddleware");

const {
  getSharedNotes,
  getClientAppointments,
} = require("../controllers/clientPortalController");

const {
  getMyPackages,
} = require("../controllers/clientPackageController");

// Shared Notes
router.get(
  "/shared-notes",
  clientAuthMiddleware,
  getSharedNotes
);

// Client Appointments
router.get(
  "/appointments",
  clientAuthMiddleware,
  getClientAppointments
);

// Client Packages
router.get(
  "/packages",
  clientAuthMiddleware,
  getMyPackages
);

module.exports = router;
