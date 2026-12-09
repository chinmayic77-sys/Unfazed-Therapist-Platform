
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  generateActivationToken,
  activateClientAccount,
} = require("../controllers/clientActivationController");

// Client activates account and creates password
router.post("/activate", activateClientAccount);

// Therapist generates activation token
router.post(
  "/:clientId/generate-token",
  authMiddleware,
  generateActivationToken
);

module.exports = router;
