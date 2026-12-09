
const SubscriptionTierConfig = require("../models/SubscriptionTierConfig");

// Check whether therapist can access a feature
const checkEntitlement = (featureKey) => {
    return async (req, res, next) => {
        try {
            const therapistId = req.user.id;

            // Find therapist subscription details
            const therapist = await require("../models/Therapist").findById(
                therapistId
            );

            if (!therapist) {
                return res.status(404).json({
                    message: "Therapist not found"
                });
            }

            // Find active subscription tier
            const tier = await SubscriptionTierConfig.findOne({
                is_active: true
            });

            if (!tier) {
                return res.status(403).json({
                    message: "No active subscription plan found"
                });
            }

            // Check whether feature is included
            if (!tier.features.includes(featureKey)) {
                return res.status(403).json({
                    message: "Upgrade your plan to access this feature",
                    requiredFeature: featureKey
                });
            }

            next();
        } catch (error) {
            res.status(500).json({
                message: "Entitlement check failed",
                error: error.message
            });
        }
    };
};

module.exports = checkEntitlement;
