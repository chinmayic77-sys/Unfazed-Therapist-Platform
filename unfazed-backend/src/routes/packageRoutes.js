
const express = require("express");
const router = express.Router();

const {
  getPackages,
  addPackage,
  updatePackage,
  deletePackage,
} = require("../controllers/packageController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getPackages);
router.post("/", authMiddleware, addPackage);
router.put("/:id", authMiddleware, updatePackage);
router.delete("/:id", authMiddleware, deletePackage);

module.exports = router;
