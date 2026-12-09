
const express = require("express");
const router = express.Router();

const {
  getClientPackages,
  assignPackage,
  useSession,
  deleteClientPackage,
} = require("../controllers/clientPackageController");

const authMiddleware = require("../middleware/authMiddleware");

// Get assigned packages
router.get("/", authMiddleware, getClientPackages);

// Assign package to client
router.post("/", authMiddleware, assignPackage);

// Use one session
router.put("/:id/use-session", authMiddleware, useSession);

// Delete assigned package
router.delete("/:id", authMiddleware, deleteClientPackage);

module.exports = router;
