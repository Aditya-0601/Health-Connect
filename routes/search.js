import express from "express";
import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();
const router = express.Router();

/* =======================================================
   🔍 SEARCH NEARBY RESOURCES
   GET /api/search/resources?type=hospital&location=Delhi
======================================================= */
router.get("/resources", async (req, res) => {
  try {
    let { type, location } = req.query;

    if (!type || !location) {
      return res.status(400).json({
        success: false,
        message: "Missing params: type (hospital|pharmacy|blood_bank), location",
      });
    }

    location = location.trim();

    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: "Missing GOOGLE_MAPS_API_KEY in .env",
      });
    }

    const typeMap = {
      hospital: "hospital",
      pharmacy: "pharmacy",
      blood_bank: "hospital",
    };

    const googleType = typeMap[type.toLowerCase()];
    if (!googleType) {
      return res.status(400).json({
        success: false,
        message: "Invalid type. Allowed: hospital | pharmacy | blood_bank",
      });
    }

    const textUrl =
      `https://maps.googleapis.com/maps/api/place/textsearch/json?` +
      `query=${encodeURIComponent(`${googleType} in ${location}, India`)}&key=${apiKey}`;

    let response = await fetch(textUrl);
    let data = await response.json();

    if (!data.results || data.results.length === 0) {
      const geoUrl =
        `https://maps.googleapis.com/maps/api/geocode/json?` +
        `address=${encodeURIComponent(location + ", India")}&key=${apiKey}`;

      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();

      if (!geoData.results?.length) {
        return res.status(404).json({
          success: false,
          message: `Location not found: ${location}`,
        });
      }

      const { lat, lng } = geoData.results[0].geometry.location;

      const nearbyUrl =
        `https://maps.googleapis.com/maps/api/place/nearbysearch/json?` +
        `location=${lat},${lng}&radius=5000&type=${googleType}&key=${apiKey}`;

      const nearRes = await fetch(nearbyUrl);
      data = await nearRes.json();
    }

    if (!data.results || data.results.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No ${type} found near ${location}`,
      });
    }

    const results = data.results.slice(0, 15).map((p) => ({
      name: p.name || "Unknown",
      address: p.formatted_address || p.vicinity || "Address not available",
      rating: p.rating ?? "N/A",
      open_now: p.opening_hours?.open_now ?? "N/A",
      location: p.geometry?.location ?? {},
      place_id: p.place_id,
    }));

    return res.json({
      success: true,
      count: results.length,
      results,
    });
  } catch (err) {
    console.error("❌ SEARCH API ERROR:", err);
    return res.status(500).json({
      success: false,
      message: "Server error while searching resources",
      error: err.message,
    });
  }
});

export default router;
