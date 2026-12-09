
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const Client = require("../models/Client");

// Generate activation token
const generateActivationToken = async (req, res) => {
  try {
    const { clientId } = req.params;

    const client = await Client.findOne({
      _id: clientId,
      therapist_id: req.user.id,
      status: "Active",
    });

    if (!client) {
      return res.status(404).json({
        message: "Client not found",
      });
    }

    if (!client.email) {
      return res.status(400).json({
        message: "Add an email address first",
      });
    }

    const activationToken = crypto.randomBytes(32).toString("hex");

    const tokenHash = crypto
      .createHash("sha256")
      .update(activationToken)
      .digest("hex");

    client.activation_token_hash = tokenHash;
    client.activation_token_expires = new Date(
      Date.now() + 30 * 60 * 1000
    );

    await client.save();

    res.status(200).json({
      message: "Activation token generated successfully",
      activationToken,
      expiresIn: "30 minutes",
    });
  } catch (error) {
    console.error("Generate activation token error:", error);

    res.status(500).json({
      message: "Could not generate activation token",
    });
  }
};

// Activate client account and set password
const activateClientAccount = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Activation token and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const client = await Client.findOne({
      activation_token_hash: tokenHash,
      activation_token_expires: { $gt: new Date() },
      status: "Active",
    }).select("+activation_token_hash +activation_token_expires");

    if (!client) {
      return res.status(400).json({
        message: "Invalid or expired activation token",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    client.password_hash = passwordHash;
    client.activation_token_hash = undefined;
    client.activation_token_expires = undefined;

    await client.save();

    res.status(200).json({
      message: "Client account activated successfully. You can now login.",
    });
  } catch (error) {
    console.error("Client activation error:", error);

    res.status(500).json({
      message: "Could not activate client account",
    });
  }
};

module.exports = {
  generateActivationToken,
  activateClientAccount,
};
