import express from "express";
import User from "../models/user.js";

const router = express.Router();

/* ======================================================
   🌍 SEARCH PROVIDERS (Frontend Search Page)
   GET /api/search/resources?type=hospital&location=Delhi
====================================================== */
router.get("/resources", async (req, res) => {
  try {
    const { type, location } = req.query;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: "Location is required",
      });
    }

    const safeLocation = location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const validRoles = ["donor", "hospital", "pharmacy", "bloodbank"];
    let role = null;

    if (type && validRoles.includes(type.toLowerCase())) {
      role = type.toLowerCase();
      if (role === "bloodbank") role = "hospital";
    }

    const query = {
      location: { $regex: new RegExp(safeLocation, "i") },
    };

    if (role) query.role = role;
    if (role === "donor") query.available = true;

    const users = await User.find(query).select("-password -__v");

    if (!users.length) {
      return res.status(404).json({
        success: false,
        message: `No ${role || "providers"} found in ${location}`,
      });
    }

    const results = users.map((u) => {
      const base = {
        name: u.name,
        email: u.email,
        phone: u.phone,
        location: u.location,
        role: u.role,
      };

      if (u.role === "pharmacy") {
        return {
          ...base,
        };
      }

      if (u.role === "hospital") {
        return {
          ...base,
        };
      }

      if (u.role === "donor") {
        return {
          ...base,
          bloodGroup: u.bloodGroup,
          available: u.available,
        };
      }

      return base;
    });

    return res.json({
      success: true,
      location,
      type: role || "all",
      count: results.length,
      results,
    });
  } catch (err) {
    console.error("❌ Search Error:", err);
    return res.status(500).json({
      success: false,
      message: "Server error while searching resources",
      error: err.message,
    });
  }
});

export default router;
