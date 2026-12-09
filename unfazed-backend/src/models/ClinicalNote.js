
const mongoose = require("mongoose");

const clinicalNoteSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },

    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
    },

    visibility: {
      type: String,
      enum: ["Private", "Shared"],
      default: "Private",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ClinicalNote", clinicalNoteSchema);
