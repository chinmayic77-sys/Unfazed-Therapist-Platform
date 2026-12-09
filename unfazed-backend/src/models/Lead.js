
const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
    {
        therapist_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Therapist",
            default: null
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            lowercase: true,
            trim: true,
            default: ""
        },

        phone: {
            type: String,
            default: ""
        },

        message: {
            type: String,
            default: ""
        },

        source: {
            type: String,
            default: "website"
        },

        status: {
            type: String,
            enum: ["new", "contacted", "converted", "closed"],
            default: "new"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Lead", leadSchema);
