
const Client = require("../models/Client");

// Get all clients belonging to logged-in therapist
exports.getClients = async (req, res) => {
  try {
    const clients = await Client.find({
      therapist_id: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch clients" });
  }
};

// Add new client
exports.addClient = async (req, res) => {
  try {
    const { name, email, phone, age, gender, notes } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Client name is required",
      });
    }

    const client = await Client.create({
      therapist_id: req.user.id,
      name,
      email,
      phone,
      age: age || undefined,
      gender,
      notes,
    });

    res.status(201).json({
      message: "Client added successfully",
      client,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add client",
      error: error.message,
    });
  }
};

// Update client
exports.updateClient = async (req, res) => {
  try {
    const client = await Client.findOneAndUpdate(
      {
        _id: req.params.id,
        therapist_id: req.user.id,
      },
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    res.status(200).json({
      message: "Client updated successfully",
      client,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update client",
      error: error.message,
    });
  }
};

// Delete client
exports.deleteClient = async (req, res) => {
  try {
    const client = await Client.findOneAndDelete({
      _id: req.params.id,
      therapist_id: req.user.id,
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    res.status(200).json({
      message: "Client deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete client",
      error: error.message,
    });
  }
};
