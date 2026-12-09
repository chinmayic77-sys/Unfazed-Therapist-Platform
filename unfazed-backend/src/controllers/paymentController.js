
const Payment = require("../models/Payment");
const Client = require("../models/Client");

// Get all payments
exports.getPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      therapist_id: req.user.id,
    })
      .populate("client_id", "name email")
      .sort({ payment_date: -1 });

    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch payments",
    });
  }
};

// Add payment
exports.addPayment = async (req, res) => {
  try {
    const {
      client_id,
      description,
      amount,
      payment_method,
      status,
      payment_date,
      notes,
    } = req.body;

    if (!client_id || !description || amount === undefined || amount === "") {
      return res.status(400).json({
        message: "Client, description and amount are required",
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        message: "Please enter a valid payment amount",
      });
    }

    const client = await Client.findOne({
      _id: client_id,
      therapist_id: req.user.id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    const payment = await Payment.create({
      therapist_id: req.user.id,
      client_id,
      description,
      amount: Number(amount),
      payment_method,
      status,
      payment_date,
      notes,
    });

    res.status(201).json({
      message: "Payment added successfully",
      payment,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add payment",
    });
  }
};

// Update payment
exports.updatePayment = async (req, res) => {
  try {
    const allowedFields = [
      "description",
      "amount",
      "payment_method",
      "status",
      "payment_date",
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.amount !== undefined &&
      (!Number.isFinite(Number(updates.amount)) || Number(updates.amount) <= 0)
    ) {
      return res.status(400).json({
        message: "Please enter a valid payment amount",
      });
    }

    if (updates.amount !== undefined) {
      updates.amount = Number(updates.amount);
    }

    const payment = await Payment.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist_id: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    ).populate("client_id", "name email");

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    res.status(200).json({
      message: "Payment updated successfully",
      payment,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update payment",
    });
  }
};

// Delete payment
exports.deletePayment = async (req, res) => {
  try {
    const payment = await Payment.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!payment) {
      return res.status(404).json({
        message: "Payment not found",
      });
    }

    res.status(200).json({
      message: "Payment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete payment",
    });
  }
};
