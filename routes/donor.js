import express from "express";
import User from "../models/user.js";
import Booking from "../models/booking.js";

const router = express.Router();

/* ===========================================================
   📋 GET DONOR BOOKINGS
   GET /api/donor/bookings/:email
=========================================================== */
router.get("/bookings/:email", async (req, res) => {
  try {
    const donor = await User.findOne({
      email: req.params.email.toLowerCase(),
      role: "donor",
    });

    if (!donor)
      return res.status(404).json({ message: "Donor not found" });

    const bookings = await Booking.find({
      provider: donor._id,
      type: "blood",
    })
      .populate("requester", "name email")
      .sort({ createdAt: -1 });

    return res.json({ bookings });
  } catch (err) {
    console.error("❌ Donor Bookings Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ===========================================================
   🔍 SEARCH DONORS
   GET /api/donor/search/find?bloodGroup=A+&location=Delhi
=========================================================== */
router.get("/search/find", async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;

    const regexLocation =
      location?.trim() ? new RegExp(location.trim(), "i") : /.*/;

    const donors = await User.find({
      role: "donor",
      bloodGroup: bloodGroup?.toUpperCase().trim(),
      location: regexLocation,
    }).select("-password -__v");

    return res.json({ donors });
  } catch (err) {
    console.error("❌ Donor Search Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ===========================================================
   🔁 TOGGLE DONOR AVAILABILITY
   PATCH /api/donor/toggle/:email
=========================================================== */
router.patch("/toggle/:email", async (req, res) => {
  try {
    const donor = await User.findOne({
      email: req.params.email.toLowerCase(),
      role: "donor",
    });

    if (!donor)
      return res.status(404).json({ message: "Donor not found" });

    donor.available = !donor.available;
    await donor.save();

    req.app.locals.io.emit("donorUpdated", {
      email: donor.email,
      available: donor.available,
    });

    return res.json({ message: "Availability updated", donor });
  } catch (err) {
    console.error("❌ Toggle Donor Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ===========================================================
   ✏ UPDATE DONOR INFO
   PATCH /api/donor/update/:email
=========================================================== */
router.patch("/update/:email", async (req, res) => {
  try {
    const { bloodGroup, location, phone } = req.body;

    const donor = await User.findOne({
      email: req.params.email.toLowerCase(),
      role: "donor",
    });

    if (!donor)
      return res.status(404).json({ message: "Donor not found" });

    if (bloodGroup) donor.bloodGroup = bloodGroup.toUpperCase().trim();
    if (location) donor.location = location.trim();
    if (phone) donor.phone = phone.trim();

    await donor.save();

    req.app.locals.io.emit("donorUpdated", { email: donor.email });

    return res.json({ message: "Donor updated", donor });
  } catch (err) {
    console.error("❌ Update Donor Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ===========================================================
   ✅ GET DONOR BY EMAIL
   GET /api/donor/:email
=========================================================== */
router.get("/:email", async (req, res) => {
  try {
    const donor = await User.findOne({
      email: req.params.email.toLowerCase(),
      role: "donor",
    }).select("-password -__v");

    if (!donor)
      return res.status(404).json({ message: "Donor not found" });

    return res.json({ donor });
  } catch (err) {
    console.error("❌ Get Donor Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
