
const Lead = require("../models/Lead");
const Therapist = require("../models/Therapist");

// Find a therapist using their public profile slug
const distributeLead = async (leadData, therapistSlug) => {
    try {
        const therapist = await Therapist.findOne({
            slug: therapistSlug
        });

        if (!therapist) {
            throw new Error("Therapist not found");
        }

        const lead = await Lead.create({
            therapist_id: therapist._id,
            name: leadData.name,
            email: leadData.email || "",
            phone: leadData.phone || "",
            message: leadData.message || "",
            source: "public_profile"
        });

        return lead;
    } catch (error) {
        console.error("Lead distribution failed:", error.message);
        throw error;
    }
};

module.exports = { distributeLead };
