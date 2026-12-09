
const Package = require("../models/Package");

// Get all packages
const getPackages = async (req, res) => {
  try {
    const packages = await Package.find({
      therapist_id: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(packages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a package
const addPackage = async (req, res) => {
  try {
    const { name, description, price, total_sessions, duration_days } = req.body;

    if (!name || !price || !total_sessions) {
      return res.status(400).json({
        message: "Name, price and total sessions are required",
      });
    }

    const newPackage = await Package.create({
      therapist_id: req.user.id,
      name,
      description,
      price,
      total_sessions,
      duration_days,
    });

    res.status(201).json({
      message: "Package created successfully",
      package: newPackage,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a package
const updatePackage = async (req, res) => {
  try {
    const { name, description, price, total_sessions, duration_days, status } =
      req.body;

    const updatedPackage = await Package.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist_id: req.user.id,
      },
      {
        name,
        description,
        price,
        total_sessions,
        duration_days,
        status,
      },
      { new: true, runValidators: true }
    );

    if (!updatedPackage) {
      return res.status(404).json({ message: "Package not found" });
    }

    res.status(200).json({
      message: "Package updated successfully",
      package: updatedPackage,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a package
const deletePackage = async (req, res) => {
  try {
    const deletedPackage = await Package.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!deletedPackage) {
      return res.status(404).json({ message: "Package not found" });
    }

    res.status(200).json({
      message: "Package deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPackages,
  addPackage,
  updatePackage,
  deletePackage,
};
