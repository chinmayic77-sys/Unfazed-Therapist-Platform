
const Session = require("../models/Session");
const Payment = require("../models/Payment");
const Client = require("../models/Client");

// Get dashboard statistics
exports.getDashboardAnalytics = async (req, res) => {
    try {
        const therapistId = req.user.id;

        // Total clients
        const totalClients = await Client.countDocuments({
            therapist_id: therapistId
        });

        // Total sessions
        const totalSessions = await Session.countDocuments({
            therapist_id: therapistId
        });

        // Completed sessions
        const completedSessions = await Session.countDocuments({
            therapist_id: therapistId,
            status: "completed"
        });

        // Cancelled sessions
        const cancelledSessions = await Session.countDocuments({
            therapist_id: therapistId,
            status: "cancelled"
        });

        // Total revenue from completed payments
        const revenueResult = await Payment.aggregate([
            {
                $match: {
                    therapist_id: therapistId,
                    status: "completed"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$amount" }
                }
            }
        ]);

        const totalRevenue =
            revenueResult.length > 0
                ? revenueResult[0].totalRevenue
                : 0;

        res.status(200).json({
            totalClients,
            totalSessions,
            completedSessions,
            cancelledSessions,
            totalRevenue
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to get analytics",
            error: error.message
        });
    }
};
