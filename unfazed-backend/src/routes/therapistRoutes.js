
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getProfile,
    updateProfile,
    getPublicProfile
} = require("../controllers/therapistController");

// Public therapist profile
router.get("/public/:slug", getPublicProfile);

// Protected therapist routes
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

module.exports = router;
