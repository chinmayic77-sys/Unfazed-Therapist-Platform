
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getClients,
  addClient,
  updateClient,
  deleteClient,
} = require("../controllers/clientController");

// Get all therapist clients
router.get("/", authMiddleware, getClients);

// Add a new client
router.post("/", authMiddleware, addClient);

// Update a client
router.put("/:id", authMiddleware, updateClient);

// Delete a client
router.delete("/:id", authMiddleware, deleteClient);

module.exports = router;
