
const Therapist = require("../models/Therapist");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate a unique profile slug
const generateSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Therapist Registration
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingTherapist = await Therapist.findOne({
      email: normalizedEmail,
    });

    if (existingTherapist) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    const password_hash = await bcrypt.hash(password, 10);

    let slug = generateSlug(name);
    let existingSlug = await Therapist.findOne({ slug });

    while (existingSlug) {
      slug = `${generateSlug(name)}-${Date.now()}`;
      existingSlug = await Therapist.findOne({ slug });
    }

    const therapist = await Therapist.create({
      name: name.trim(),
      email: normalizedEmail,
      password_hash,
      slug,
    });

    res.status(201).json({
      message: "Registration successful",
      therapist: {
        id: therapist._id,
        name: therapist.name,
        email: therapist.email,
        slug: therapist.slug,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
};

// Therapist Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const therapist = await Therapist.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!therapist) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      therapist.password_hash
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      { id: therapist._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      therapist: {
        id: therapist._id,
        name: therapist.name,
        email: therapist.email,
        phone: therapist.phone || "",
        slug: therapist.slug,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
};

// Get Therapist Profile
exports.getProfile = async (req, res) => {
  try {
    const therapist = await Therapist.findById(req.user.id).select(
      "-password_hash"
    );

    if (!therapist) {
      return res.status(404).json({
        message: "Therapist not found",
      });
    }

    res.status(200).json({
      therapist,
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not load profile",
    });
  }
};

// Update Therapist Profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingTherapist = await Therapist.findOne({
      email: normalizedEmail,
      _id: { $ne: req.user.id },
    });

    if (existingTherapist) {
      return res.status(400).json({
        message: "This email is already registered",
      });
    }

    const therapist = await Therapist.findById(req.user.id);

    if (!therapist) {
      return res.status(404).json({
        message: "Therapist not found",
      });
    }

    therapist.name = name.trim();
    therapist.email = normalizedEmail;
    therapist.phone = phone ? phone.trim() : "";

    await therapist.save();

    res.status(200).json({
      message: "Profile updated successfully",
      therapist: {
        id: therapist._id,
        name: therapist.name,
        email: therapist.email,
        phone: therapist.phone,
        slug: therapist.slug,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Profile update failed",
      error: error.message,
    });
  }
};
