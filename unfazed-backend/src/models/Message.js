
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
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

    sender: {
      type: String,
      enum: ["Therapist", "Client"],
      required: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    is_read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
