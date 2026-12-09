
const SessionNote = require("../models/SessionNote");
const Session = require("../models/Session");
const Client = require("../models/Client");

// Create a session note
exports.createNote = async (req, res) => {
    try {
        const { client_id, session_id, type, content } = req.body;

        if (!client_id || !session_id || !content) {
            return res.status(400).json({
                message: "Client, session and note content are required"
            });
        }

        if (type && !["private", "shared"].includes(type)) {
            return res.status(400).json({
                message: "Note type must be private or shared"
            });
        }

        const client = await Client.findOne({
            _id: client_id,
            therapist_id: req.user.id
        });

        const session = await Session.findOne({
            _id: session_id,
            client_id,
            therapist_id: req.user.id
        });

        if (!client || !session) {
            return res.status(404).json({
                message: "Client or session not found"
            });
        }

        const note = await SessionNote.create({
            therapist_id: req.user.id,
            client_id,
            session_id,
            type: type || "private",
            content
        });

        res.status(201).json({
            message: "Note created successfully",
            note
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to create note",
            error: error.message
        });
    }
};

// Get therapist notes (private and shared)
exports.getTherapistNotes = async (req, res) => {
    try {
        const notes = await SessionNote.find({
            therapist_id: req.user.id
        })
            .populate("client_id", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get notes",
            error: error.message
        });
    }
};

// Get notes shared with a client
exports.getSharedNotesForClient = async (req, res) => {
    try {
        const notes = await SessionNote.find({
            client_id: req.params.clientId,
            type: "shared"
        }).select("content session_id createdAt");

        res.status(200).json(notes);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get shared notes",
            error: error.message
        });
    }
};
