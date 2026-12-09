
const ClinicalNote = require("../models/ClinicalNote");
const Client = require("../models/Client");

// Get all clinical notes
exports.getNotes = async (req, res) => {
  try {
    const notes = await ClinicalNote.find({
      therapist_id: req.user.id,
    })
      .populate("client_id", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch clinical notes",
    });
  }
};

// Add clinical note
exports.addNote = async (req, res) => {
  try {
    const { client_id, title, content, visibility } = req.body;

    if (!client_id || !title || !content) {
      return res.status(400).json({
        message: "Client, title and content are required",
      });
    }

    const client = await Client.findOne({
      _id: client_id,
      therapist_id: req.user.id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    const note = await ClinicalNote.create({
      therapist_id: req.user.id,
      client_id,
      title,
      content,
      visibility: visibility || "Private",
    });

    res.status(201).json({
      message: "Clinical note saved successfully",
      note,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to save clinical note",
    });
  }
};

// Update clinical note
exports.updateNote = async (req, res) => {
  try {
    const allowedFields = ["title", "content", "visibility"];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const note = await ClinicalNote.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist_id: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("client_id", "name email");

    if (!note) {
      return res.status(404).json({
        message: "Clinical note not found",
      });
    }

    res.status(200).json({
      message: "Clinical note updated successfully",
      note,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update clinical note",
    });
  }
};

// Delete clinical note
exports.deleteNote = async (req, res) => {
  try {
    const note = await ClinicalNote.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!note) {
      return res.status(404).json({
        message: "Clinical note not found",
      });
    }

    res.status(200).json({
      message: "Clinical note deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete clinical note",
    });
  }
};
