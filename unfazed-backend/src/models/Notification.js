
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    therapist_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Therapist",
      required: true,
    },

    client_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      default: null,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["Message", "Appointment", "Payment", "General"],
      default: "General",
    },

    related_id: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    is_read: {
      type: Boolean,
      default: false,
    },

    client_is_read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
