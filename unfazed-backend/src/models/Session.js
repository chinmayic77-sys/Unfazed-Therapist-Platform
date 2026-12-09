
const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        therapist_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Therapist",
            required: true
        },

        client_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Client",
            required: true
        },

        date: {
            type: Date,
            required: true
        },

        duration: {
            type: Number,
            enum: [30, 45, 60, 90],
            default: 60
        },

        status: {
            type: String,
            enum: ["booked", "completed", "cancelled", "no-show"],
            default: "booked"
        },

        meeting_link: {
            type: String,
            default: ""
        },

        amount: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Session", sessionSchema);
