
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addAvailability,
    getAvailability,
    bookSession,
    getSessions
} = require("../controllers/schedulingController");

// All scheduling routes require login
router.use(protect);

// Add therapist availability
router.post("/availability", addAvailability);

// Get therapist availability
router.get("/availability", getAvailability);

// Book a session
router.post("/sessions", bookSession);

// Get all sessions
router.get("/sessions", getSessions);

module.exports = router;
