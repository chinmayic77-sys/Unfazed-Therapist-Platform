
const jwt = require("jsonwebtoken");
const Client = require("../models/Client");

const clientAuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Client authentication required. Please login.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Only client tokens are allowed
    if (decoded.role !== "client") {
      return res.status(403).json({
        message: "Access denied. Client account required.",
      });
    }

    const client = await Client.findById(decoded.id);

    if (!client || client.status !== "Active") {
      return res.status(401).json({
        message: "Client account not found or inactive.",
      });
    }

    req.client = client;
    req.user = {
      id: client._id,
      role: "client",
    };

    next();
  } catch (error) {
    console.error("Client authentication error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired client token. Please login again.",
    });
  }
};

module.exports = clientAuthMiddleware;
