
const mongoose = require("mongoose");

const subscriptionTierConfigSchema = new mongoose.Schema(
    {
        tier_name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        billing_cycle: {
            type: String,
            enum: ["monthly", "yearly"],
            default: "monthly"
        },

        features: {
            type: [String],
            default: []
        },

        limits: {
            max_clients: {
                type: Number,
                default: 10
            },

            max_sessions: {
                type: Number,
                default: 20
            }
        },

        is_active: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model(
    "SubscriptionTierConfig",
    subscriptionTierConfigSchema
);
