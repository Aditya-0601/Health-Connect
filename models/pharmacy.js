import mongoose from "mongoose";

const pharmacySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    name: { type: String, required: true, trim: true },

    location: { type: String, required: true, trim: true },

    contact: { type: String, default: "", trim: true },

    medicines: [
      {
        name: { type: String, required: true, trim: true },
        price: { type: Number, default: 0, min: 0 },
        stock: { type: Number, default: 0, min: 0 },
      },
    ],

    services: {
      homeDelivery: { type: Boolean, default: false },
      emergencyMedicines: { type: Boolean, default: true },
      open24Hours: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

pharmacySchema.pre("save", async function (next) {
  try {
    if (Array.isArray(this.medicines)) {
      this.medicines = this.medicines.map((m) => ({
        ...m,
        name: m.name.trim().toLowerCase(),
      }));
    }

    if (this.userId) {
      const User = mongoose.model("User");
      const user = await User.findById(this.userId);
      if (user) {
        if (!this.name) this.name = user.name;
        if (!this.location) this.location = user.location || "";
        if (!this.contact) this.contact = user.phone || "";
      }
    }
  } catch (e) {}

  next();
});

export default mongoose.models.Pharmacy ||
  mongoose.model("Pharmacy", pharmacySchema);
