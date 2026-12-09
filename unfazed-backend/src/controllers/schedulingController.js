
const Availability = require("../models/Availability");
const Session = require("../models/Session");

// Add therapist availability
exports.addAvailability = async (req, res) => {
    try {
        const {
            day_of_week,
            start_time,
            end_time,
            is_available
        } = req.body;

        if (
            day_of_week === undefined ||
            !start_time ||
            !end_time
        ) {
            return res.status(400).json({
                message: "Day, start time and end time are required"
            });
        }

        const availability = await Availability.create({
            therapist_id: req.user.id,
            day_of_week,
            start_time,
            end_time,
            is_available
        });

        res.status(201).json({
            message: "Availability added successfully",
            availability
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to add availability",
            error: error.message
        });
    }
};

// Get therapist availability
exports.getAvailability = async (req, res) => {
    try {
        const availability = await Availability.find({
            therapist_id: req.user.id
        });

        res.status(200).json(availability);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get availability",
            error: error.message
        });
    }
};

// Book a session
exports.bookSession = async (req, res) => {
    try {
        const { client_id, date, duration, amount } = req.body;

        if (!client_id || !date) {
            return res.status(400).json({
                message: "Client and session date are required"
            });
        }

        const sessionDate = new Date(date);

        if (Number.isNaN(sessionDate.getTime())) {
            return res.status(400).json({
                message: "Invalid session date"
            });
        }

        const sessionDuration = Number(duration || 60);

        if (![30, 45, 60, 90].includes(sessionDuration)) {
            return res.status(400).json({
                message: "Invalid session duration"
            });
        }

        const sessionEnd = new Date(
            sessionDate.getTime() + sessionDuration * 60000
        );

        const overlappingSession = await Session.findOne({
            therapist_id: req.user.id,
            status: "booked",
            date: {
                $lt: sessionEnd
            }
        }).populate("client_id", "name");

        if (overlappingSession) {
            const existingEnd = new Date(
                overlappingSession.date.getTime() +
                overlappingSession.duration * 60000
            );

            if (existingEnd > sessionDate) {
                return res.status(409).json({
                    message: "This time slot is already booked"
                });
            }
        }

        const session = await Session.create({
            therapist_id: req.user.id,
            client_id,
            date: sessionDate,
            duration: sessionDuration,
            amount: amount || 0
        });

        res.status(201).json({
            message: "Session booked successfully",
            session
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to book session",
            error: error.message
        });
    }
};

// Get therapist sessions
exports.getSessions = async (req, res) => {
    try {
        const sessions = await Session.find({
            therapist_id: req.user.id
        })
            .populate("client_id", "name email phone")
            .sort({ date: 1 });

        res.status(200).json(sessions);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get sessions",
            error: error.message
        });
    }
};
