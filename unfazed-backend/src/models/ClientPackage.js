
const mongoose = require("mongoose");

const clientPackageSchema = new mongoose.Schema(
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

    package_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package",
      required: true,
    },

    total_sessions: {
      type: Number,
      required: true,
      min: 1,
    },

    remaining_sessions: {
      type: Number,
      required: true,
      min: 0,
    },

    amount_paid: {
      type: Number,
      required: true,
      min: 0,
    },

    purchase_date: {
      type: Date,
      default: Date.now,
    },

    expiry_date: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["Active", "Completed", "Expired", "Cancelled"],
      default: "Active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ClientPackage", clientPackageSchema);
