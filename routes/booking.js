import express from "express";
import User from "../models/user.js";
import Booking from "../models/booking.js";
import CompletedBooking from "../models/completedBooking.js";

const router = express.Router();

/* ============================================================
   📦 CREATE BOOKING
============================================================ */
router.post("/create", async (req, res) => {
  try {
    const { requesterEmail, providerEmail, type, details } = req.body;

    if (!requesterEmail || !providerEmail || !type) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const requester = await User.findOne({ email: requesterEmail.toLowerCase() });
    const provider = await User.findOne({ email: providerEmail.toLowerCase() });

    if (!requester || !provider) {
      return res.status(404).json({ message: "Requester or provider not found" });
    }

    const booking = await Booking.create({
      requester: requester._id,
      provider: provider._id,
      type,
      details: details || {},
      status: "pending",
    });

    req.app.locals.io.emit("bookingCreated", {
      id: booking._id,
      requester: requester.email,
      provider: provider.email,
      type,
    });

    return res.status(201).json({ message: "Booking created", booking });
  } catch (err) {
    console.error("❌ Booking Create Error:", err);
    return res.status(500).json({ error: "Server error creating booking" });
  }
});

/* ============================================================
   📊 DASHBOARD BOOKINGS
============================================================ */
router.get("/dashboard/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email.toLowerCase() });
    if (!user) return res.status(404).json({ message: "User not found" });

    const active = await Booking.find({
      $or: [{ requester: user._id }, { provider: user._id }],
    })
      .populate("requester", "email name")
      .populate("provider", "email name")
      .lean();

    const completed = await CompletedBooking.find({
      $or: [{ requester: user._id }, { provider: user._id }],
    })
      .populate("requester", "email name")
      .populate("provider", "email name")
      .lean();

    return res.json({
      pending: active.filter((b) => b.status === "pending"),
      accepted: active.filter((b) => b.status === "accepted"),
      rejected: active.filter((b) => b.status === "rejected"),
      completed,
    });
  } catch (err) {
    console.error("❌ Dashboard Error:", err);
    return res.status(500).json({ error: "Server error loading dashboard" });
  }
});

/* ============================================================
   ✅ ACCEPT BOOKING
============================================================ */
router.patch("/accept/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("requester", "email name")
      .populate("provider", "email name");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "accepted";
    await booking.save();

    req.app.locals.io.emit("bookingUpdated", { booking });

    return res.json({ message: "Booking accepted", booking });
  } catch (err) {
    console.error("❌ Accept Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ============================================================
   ❌ REJECT BOOKING
============================================================ */
router.patch("/reject/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("requester", "email name")
      .populate("provider", "email name");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "rejected";
    booking.rejectionReason = req.body.reason || "";
    await booking.save();

    req.app.locals.io.emit("bookingUpdated", { booking });

    return res.json({ message: "Booking rejected", booking });
  } catch (err) {
    console.error("❌ Reject Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ============================================================
   🎉 COMPLETE BOOKING
============================================================ */
router.patch("/complete/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("requester", "email name")
      .populate("provider", "email name");

    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const completed = await CompletedBooking.create({
      requester: booking.requester._id,
      provider: booking.provider._id,
      type: booking.type,
      details: booking.details || {},
      rejectionReason: booking.rejectionReason || "",
    });

    await booking.deleteOne();

    req.app.locals.io.emit("bookingCompleted", {
      id: completed._id,
      requester: booking.requester.email,
      provider: booking.provider.email,
    });

    return res.json({ message: "Booking completed", completed });
  } catch (err) {
    console.error("❌ Complete Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* ============================================================
   🩸 DONOR BOOKINGS (For DonorPanel)
============================================================ */
router.get("/donor/bookings/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email.toLowerCase() });
    if (!user) return res.status(404).json({ message: "User not found" });

    const bookings = await Booking.find({
      provider: user._id,
      type: "blood",
    })
      .populate("requester", "name email")
      .lean();

    return res.json({ bookings });
  } catch (err) {
    console.error("❌ Donor Bookings Error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
