
const ClientPackage = require("../models/ClientPackage");
const Client = require("../models/Client");
const Package = require("../models/Package");

// Get all assigned packages for therapist
const getClientPackages = async (req, res) => {
  try {
    const packages = await ClientPackage.find({
      therapist_id: req.user.id,
    })
      .populate("client_id", "name email")
      .populate("package_id", "name price");

    res.status(200).json(packages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Assign package to a client
const assignPackage = async (req, res) => {
  try {
    const { client_id, package_id, amount_paid } = req.body;

    if (!client_id || !package_id) {
      return res.status(400).json({
        message: "Client and package are required",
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

    const selectedPackage = await Package.findOne({
      _id: package_id,
      therapist_id: req.user.id,
      status: "Active",
    });

    if (!selectedPackage) {
      return res.status(404).json({
        message: "Active package not found",
      });
    }

    const paidAmount =
      amount_paid === undefined || amount_paid === ""
        ? selectedPackage.price
        : Number(amount_paid);

    if (!Number.isFinite(paidAmount) || paidAmount < 0) {
      return res.status(400).json({
        message: "Enter a valid payment amount",
      });
    }

    const purchaseDate = new Date();
    const expiryDate = new Date(purchaseDate);

    expiryDate.setDate(
      expiryDate.getDate() + selectedPackage.duration_days
    );

    const newClientPackage = await ClientPackage.create({
      therapist_id: req.user.id,
      client_id,
      package_id,
      total_sessions: selectedPackage.total_sessions,
      remaining_sessions: selectedPackage.total_sessions,
      amount_paid: paidAmount,
      purchase_date: purchaseDate,
      expiry_date: expiryDate,
    });

    res.status(201).json({
      message: "Package assigned successfully",
      clientPackage: newClientPackage,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Use one session
const useSession = async (req, res) => {
  try {
    const clientPackage = await ClientPackage.findOne({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!clientPackage) {
      return res.status(404).json({
        message: "Assigned package not found",
      });
    }

    if (clientPackage.status !== "Active") {
      return res.status(400).json({
        message: "This package is not active",
      });
    }

    if (clientPackage.expiry_date < new Date()) {
      clientPackage.status = "Expired";
      await clientPackage.save();

      return res.status(400).json({
        message: "This package has expired",
      });
    }

    if (clientPackage.remaining_sessions <= 0) {
      clientPackage.status = "Completed";
      await clientPackage.save();

      return res.status(400).json({
        message: "No sessions remaining",
      });
    }

    clientPackage.remaining_sessions -= 1;

    if (clientPackage.remaining_sessions === 0) {
      clientPackage.status = "Completed";
    }

    await clientPackage.save();

    res.status(200).json({
      message: "Session used successfully",
      clientPackage,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete assigned package
const deleteClientPackage = async (req, res) => {
  try {
    const deletedPackage = await ClientPackage.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!deletedPackage) {
      return res.status(404).json({
        message: "Assigned package not found",
      });
    }

    res.status(200).json({
      message: "Assigned package deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get packages assigned to logged-in client
const getMyPackages = async (req, res) => {
  try {
    const packages = await ClientPackage.find({
      client_id: req.client._id,
    })
      .populate(
        "package_id",
        "name price total_sessions duration_days"
      )
      .sort({ purchase_date: -1 });

    res.status(200).json(packages);
  } catch (error) {
    console.error("Get client packages error:", error);

    res.status(500).json({
      message: "Could not load your packages",
    });
  }
};

module.exports = {
  getClientPackages,
  assignPackage,
  useSession,
  deleteClientPackage,
  getMyPackages,
};
