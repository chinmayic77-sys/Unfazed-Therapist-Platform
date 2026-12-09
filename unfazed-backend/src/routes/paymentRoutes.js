
const express = require("express");
const router = express.Router();

const {
  getPayments,
  addPayment,
  updatePayment,
  deletePayment,
} = require("../controllers/paymentController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all payments
router.get("/", authMiddleware, getPayments);

// Add payment
router.post("/", authMiddleware, addPayment);

// Update payment
router.put("/:id", authMiddleware, updatePayment);

// Delete payment
router.delete("/:id", authMiddleware, deletePayment);

module.exports = router;
