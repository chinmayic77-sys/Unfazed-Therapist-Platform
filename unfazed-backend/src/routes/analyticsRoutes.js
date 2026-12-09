
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getDashboardAnalytics
} = require("../controllers/analyticsController");

// Analytics route requires therapist login
router.get("/dashboard", protect, getDashboardAnalytics);

module.exports = router;
