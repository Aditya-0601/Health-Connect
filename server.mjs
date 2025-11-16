// =============================
// 📦 Imports
// =============================
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";

// =============================
// 🧩 Routes
// =============================
import authRoutes from "./routes/auth.js";
import donorRoutes from "./routes/donor.js";
import hospitalRoutes from "./routes/hospital.js";
import pharmacyRoutes from "./routes/pharmacy.js";
import bookingRoutes from "./routes/booking.js";
import searchRoutes from "./routes/search.js";
import exploreRoutes from "./routes/explore.js";

// =============================
// ⚙️ Config
// =============================
dotenv.config();
const app = express();

// =============================
// 🧱 Middleware
// =============================
app.use(
  cors({
    origin: ["http://localhost:5173"],
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));

// =============================
// 🔍 Health Check Route
// =============================
app.get("/", (req, res) => {
  res.send({
    status: "running",
    message: "✅ Health Connect API Running",
    time: new Date().toISOString(),
  });
});

// =============================
// 🩸 API Routes
// =============================
app.use("/api/auth", authRoutes);
app.use("/api/donor", donorRoutes);
app.use("/api/hospital", hospitalRoutes);
app.use("/api/pharmacy", pharmacyRoutes);
app.use("/api/booking", bookingRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/explore", exploreRoutes);

// =============================
// 💾 MongoDB Connection
// =============================
mongoose
  .connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 20000,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ DB Connection Error:", err);
    process.exit(1);
  });

mongoose.connection.on("disconnected", () =>
  console.log("⚠️ MongoDB Disconnected")
);

mongoose.connection.on("reconnected", () =>
  console.log("🔄 MongoDB Reconnected")
);

// =============================
// ⚡ Socket.IO Setup
// =============================
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
  pingTimeout: 60000,
});

io.on("connection", (socket) => {
  console.log(`⚡ Socket connected: ${socket.id}`);

  socket.on("disconnect", () =>
    console.log(`⚡ Socket disconnected: ${socket.id}`)
  );
});

// Make io available for all routes
app.locals.io = io;

// =============================
// 🛡 Global Error Handler
// =============================
app.use((err, req, res, next) => {
  console.error("🔥 Unhandled Error:", err.message);
  res.status(500).json({ success: false, error: "Server error" });
});

// =============================
// 🚀 Start Server
// =============================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
