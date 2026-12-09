
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createNote,
    getTherapistNotes,
    getSharedNotesForClient
} = require("../controllers/noteController");

// Therapist routes require login
router.post("/", protect, createNote);
router.get("/therapist", protect, getTherapistNotes);

// Client-facing shared notes route
// Client authentication must be added before production use.
router.get("/client/:clientId/shared", getSharedNotesForClient);

module.exports = router;
