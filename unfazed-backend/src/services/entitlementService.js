
const SubscriptionTierConfig = require("../models/SubscriptionTierConfig");

// Central entitlement checking function
const canAccess = async (therapistId, featureKey) => {
    try {
        const tier = await SubscriptionTierConfig.findOne({
            is_active: true
        });

        if (!tier) {
            return false;
        }

        return tier.features.includes(featureKey);
    } catch (error) {
        console.error("Entitlement check failed:", error.message);
        return false;
    }
};

module.exports = { canAccess };
