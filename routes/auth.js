import express from "express";
import User from "../models/user.js";
import Donor from "../models/donor.js";
import Pharmacy from "../models/pharmacy.js";
import Hospital from "../models/hospital.js";

const router = express.Router();

/* =====================================================
   🧾 REGISTER USER + CREATE ROLE PROFILE
===================================================== */
router.post("/register", async (req, res) => {
  try {
    const { 
      name, 
      email, 
      phone, 
      password, 
      role, 
      location,
      bloodGroup,
      bedsAvailable 
    } = req.body;

    if (!name || !email || !password || !role || !location) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    /* ---------------- CREATE USER ---------------- */
    const user = await User.create({
      name,
      email,
      phone,
      password,
      role,
      location,
      bloodGroup: role === "donor" ? bloodGroup?.toUpperCase() : undefined,
      bedsAvailable: role === "hospital" ? Number(bedsAvailable || 0) : 0,
    });

    let profile = null;

    /* ---------------- DONOR PROFILE ---------------- */
    if (role === "donor") {
      if (!bloodGroup || !/^(A|B|AB|O)[+-]$/.test(bloodGroup.toUpperCase())) {
        return res.status(400).json({
          message: "Valid blood group required (A+, A-, B+, B-, O+, O-, AB+, AB-)"
        });
      }

      profile = await Donor.create({
        userId: user._id,
        name,
        bloodGroup: bloodGroup.toUpperCase(),
        location,
        phone,
      });
    }

    /* ---------------- HOSPITAL PROFILE ---------------- */
    if (role === "hospital") {
      profile = await Hospital.create({
        userId: user._id,
        name,
        location,
        contact: phone,
        bedsAvailable: Number(bedsAvailable) || 0,
      });
    }

    /* ---------------- PHARMACY PROFILE ---------------- */
    if (role === "pharmacy") {
      profile = await Pharmacy.create({
        userId: user._id,
        name,
        location,
        contact: phone,
      });
    }

    return res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
      },
      profile,
    });

  } catch (err) {
    console.error("❌ Registration Error:", err);
    return res.status(500).json({ message: "Server error while registering user" });
  }
});


/* =====================================================
   🔐 LOGIN (FIXED)
===================================================== */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email & password required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const match = await user.matchPassword(password);
    if (!match) {
      return res.status(400).json({ message: "Invalid password" });
    }

    return res.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        location: user.location,
      },
    });

  } catch (err) {
    console.error("❌ Login Error:", err);
    return res.status(500).json({ message: "Server error during login" });
  }
});

export default router;
