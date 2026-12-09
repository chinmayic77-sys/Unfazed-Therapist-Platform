
const express = require("express");
const router = express.Router();

const {
  clientLogin,
} = require("../controllers/clientAuthController");

// Client Login
router.post("/login", clientLogin);

module.exports = router;
