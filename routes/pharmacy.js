import express from "express";
import User from "../models/user.js";

const router = express.Router();

/* GET HOSPITAL INFO */
router.get("/info/:email", async (req, res) => {
  const user = await User.findOne({ email: req.params.email, role: "hospital" });
  if (!user) return res.status(404).json({ success: false, message: "Hospital not found" });

  res.json({ success: true, hospital: user });
});

/* ADD STOCK */
router.post("/update-stock", async (req, res) => {
  const { email, group, units } = req.body;

  const h = await User.findOne({ email, role: "hospital" });
  if (!h) return res.status(404).json({ success: false, message: "Hospital not found" });

  const clean = group.trim().toUpperCase();
  const exist = h.bloodStock.find((b) => b.group === clean);

  if (exist) exist.units += Number(units);
  else h.bloodStock.push({ group: clean, units });

  await h.save();
  req.app.locals.io.emit("hospitalUpdated", { email, bloodStock: h.bloodStock });

  res.json({ success: true, bloodStock: h.bloodStock });
});

/* UPDATE STOCK */
router.patch("/stock/:email/:group", async (req, res) => {
  const { email, group } = req.params;
  const { units } = req.body;

  const h = await User.findOne({ email, role: "hospital" });
  if (!h) return res.status(404).json({ success: false, message: "Hospital not found" });

  const item = h.bloodStock.find((b) => b.group === group.toUpperCase());
  if (!item) return res.status(404).json({ success: false, message: "Stock not found" });

  item.units = Number(units);
  await h.save();

  req.app.locals.io.emit("hospitalUpdated", { email, bloodStock: h.bloodStock });

  res.json({ success: true, bloodStock: h.bloodStock });
});

/* DELETE STOCK */
router.delete("/stock/:email/:group", async (req, res) => {
  const { email, group } = req.params;

  const h = await User.findOne({ email, role: "hospital" });
  if (!h) return res.status(404).json({ success: false, message: "Hospital not found" });

  h.bloodStock = h.bloodStock.filter((b) => b.group !== group.toUpperCase());
  await h.save();

  req.app.locals.io.emit("hospitalUpdated", { email, bloodStock: h.bloodStock });

  res.json({ success: true, bloodStock: h.bloodStock });
});

export default router;
