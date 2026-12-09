
const Therapist = require("../models/Therapist");

// Get therapist profile
exports.getProfile = async (req, res) => {
    try {
        const therapist = await Therapist.findById(req.user.id).select(
            "-password_hash"
        );

        if (!therapist) {
            return res.status(404).json({
                message: "Therapist not found"
            });
        }

        res.status(200).json(therapist);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get profile",
            error: error.message
        });
    }
};

// Update therapist profile
exports.updateProfile = async (req, res) => {
    try {
        const { name, bio, specializations, languages } = req.body;

        const therapist = await Therapist.findByIdAndUpdate(
            req.user.id,
            {
                name,
                bio,
                specializations,
                languages
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password_hash");

        if (!therapist) {
            return res.status(404).json({
                message: "Therapist not found"
            });
        }

        res.status(200).json({
            message: "Profile updated successfully",
            therapist
        });
    } catch (error) {
        res.status(500).json({
            message: "Profile update failed",
            error: error.message
        });
    }
};

// Get public therapist profile using slug
exports.getPublicProfile = async (req, res) => {
    try {
        const therapist = await Therapist.findOne({
            slug: req.params.slug
        }).select("name bio specializations languages slug");

        if (!therapist) {
            return res.status(404).json({
                message: "Therapist profile not found"
            });
        }

        res.status(200).json(therapist);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get public profile",
            error: error.message
        });
    }
};
