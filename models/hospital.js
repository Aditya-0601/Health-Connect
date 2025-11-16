import mongoose from "mongoose";

const donorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    bloodGroup: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      match: /^(A|B|AB|O)[+-]$/, // Correct pattern
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    available: {
      type: Boolean,
      default: true,
    },

    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
      },
    ],
  },
  { timestamps: true }
);

// SINGLE CLEAN PRE-SAVE HOOK
donorSchema.pre("save", async function (next) {
  try {
    // Ensure uppercase blood group
    if (this.bloodGroup) {
      this.bloodGroup = this.bloodGroup.toUpperCase().trim();
    }

    // Auto-fill donor fields from User
    if (this.userId) {
      const User = mongoose.model("User");
      const user = await User.findById(this.userId);

      if (user) {
        if (!this.name) this.name = user.name;
        if (!this.location) this.location = user.location || "";
        if (!this.phone) this.phone = user.phone || "";
      }
    }
  } catch (err) {
    console.error("Donor pre-save error:", err);
  }

  next();
});

export default mongoose.models.Donor || mongoose.model("Donor", donorSchema);
