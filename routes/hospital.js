import express from "express";
import User from "../models/user.js";
import Booking from "../models/booking.js";

const router = express.Router();

/* =======================================================
   🔍 SEARCH HOSPITALS BY LOCATION
   GET /api/hospital/search?location=Delhi
======================================================= */
router.get("/search", async (req, res) => {
  try {
    const { location } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: "Location is required",
      });
    }

    const safeLocation = location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const hospitals = await User.find({
      role: "hospital",
      location: { $regex: new RegExp(safeLocation, "i") },
    }).select("-password -__v");

    if (!hospitals.length) {
      return res.status(404).json({
        success: false,
        message: `No hospitals found in ${location}`,
      });
    }

    res.json({
      success: true,
      count: hospitals.length,
      hospitals,
    });
  } catch (err) {
    console.error("❌ Hospital Search Error:", err);
    res.status(500).json({
      success: false,
      error: "Server error while searching hospitals",
    });
  }
});

/* =======================================================
   🏥 GET HOSPITAL BY EMAIL
   GET /api/hospital/info/:email
======================================================= */
router.get("/info/:email", async (req, res) => {
  try {
    const email = req.params.email.toLowerCase();
    const hospital = await User.findOne({
      email,
      role: "hospital",
    }).select("-password -__v");

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    res.json({ success: true, hospital });
  } catch (err) {
    console.error("❌ Hospital Info Error:", err);
    res.status(500).json({
      success: false,
      error: "Server error fetching hospital info",
    });
  }
});

/* =======================================================
   🏥 UPDATE HOSPITAL RESOURCES
   PATCH /api/hospital/update/:email
======================================================= */
router.patch("/update/:email", async (req, res) => {
  try {
    const email = req.params.email.toLowerCase();
    const { bedsAvailable, icuBeds, ambulances } = req.body;

    const hospital = await User.findOne({
      email,
      role: "hospital",
    });

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    const valid = (v) =>
      typeof v === "number" && v >= 0 && !isNaN(v) ? v : null;

    const beds = valid(bedsAvailable);
    const icu = valid(icuBeds);
    const amb = valid(ambulances);

    if (beds !== null) hospital.bedsAvailable = beds;
    if (icu !== null) hospital.icuBeds = icu;
    if (amb !== null) hospital.ambulances = amb;

    await hospital.save();

    req.app.locals.io.emit("hospitalUpdated", {
      email: hospital.email,
      bedsAvailable: hospital.bedsAvailable,
      icuBeds: hospital.icuBeds,
      ambulances: hospital.ambulances,
    });

    res.json({
      success: true,
      message: "Hospital updated",
      hospital,
    });
  } catch (err) {
    console.error("❌ Hospital Update Error:", err);
    res.status(500).json({
      success: false,
      error: "Server error updating hospital",
    });
  }
});

/* =======================================================
   📋 GET HOSPITAL BOOKINGS
   GET /api/hospital/bookings/:email
======================================================= */
router.get("/bookings/:email", async (req, res) => {
  try {
    const email = req.params.email.toLowerCase();
    const hospital = await User.findOne({
      email,
      role: "hospital",
    });

    if (!hospital) {
      return res.status(404).json({
        success: false,
        message: "Hospital not found",
      });
    }

    const bookings = await Booking.find({
      provider: hospital._id,
    })
      .populate("requester", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings,
    });
  } catch (err) {
    console.error("❌ Hospital Booking Fetch Error:", err);
    res.status(500).json({
      success: false,
      error: "Server error loading bookings",
    });
  }
});

export default router;
