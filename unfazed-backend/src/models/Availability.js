
const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema(
    {
        therapist_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Therapist",
            required: true
        },

        day_of_week: {
            type: Number,
            required: true,
            min: 0,
            max: 6
        },

        start_time: {
            type: String,
            required: true
        },

        end_time: {
            type: String,
            required: true
        },

        is_available: {
            type: Boolean,
            default: true
        },

        date_override: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Availability", availabilitySchema);
