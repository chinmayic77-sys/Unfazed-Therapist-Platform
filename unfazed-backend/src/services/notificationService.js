
const nodemailer = require("nodemailer");

// Create email transporter
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Send email notification
const sendEmailNotification = async (to, subject, message) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
            console.log("Email settings are not configured.");
            return false;
        }

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to,
            subject,
            text: message
        });

        console.log("Email notification sent successfully");
        return true;
    } catch (error) {
        console.error("Email notification failed:", error.message);
        return false;
    }
};

module.exports = { sendEmailNotification };
