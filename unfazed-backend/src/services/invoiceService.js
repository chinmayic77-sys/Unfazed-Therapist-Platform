
const PDFDocument = require("pdfkit");

// Generate payment invoice as PDF
const generateInvoice = (payment, client, therapist) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument();
            const buffers = [];

            doc.on("data", (chunk) => buffers.push(chunk));

            doc.on("end", () => {
                resolve(Buffer.concat(buffers));
            });

            doc.on("error", reject);

            doc.fontSize(22).text("UNFAZED - PAYMENT INVOICE", {
                align: "center"
            });

            doc.moveDown();

            doc.fontSize(12).text(`Therapist: ${therapist.name}`);
            doc.text(`Client: ${client.name}`);
            doc.text(`Client Email: ${client.email}`);
            doc.text(`Invoice Date: ${new Date().toLocaleDateString()}`);

            doc.moveDown();

            doc.text(`Payment ID: ${payment._id}`);
            doc.text(`Amount: Rs. ${payment.amount}`);
            doc.text(`Currency: ${payment.currency}`);
            doc.text(`Status: ${payment.status}`);

            doc.moveDown();

            doc.text("Thank you for choosing Unfazed.", {
                align: "center"
            });

            doc.end();
        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { generateInvoice };
