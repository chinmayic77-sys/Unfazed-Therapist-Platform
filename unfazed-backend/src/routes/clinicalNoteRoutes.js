
const express = require("express");
const router = express.Router();

const {
  getNotes,
  addNote,
  updateNote,
  deleteNote,
} = require("../controllers/clinicalNoteController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all clinical notes
router.get("/", authMiddleware, getNotes);

// Add clinical note
router.post("/", authMiddleware, addNote);

// Update clinical note
router.put("/:id", authMiddleware, updateNote);

// Delete clinical note
router.delete("/:id", authMiddleware, deleteNote);

module.exports = router;
