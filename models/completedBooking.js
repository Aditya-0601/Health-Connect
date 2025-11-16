import mongoose from "mongoose";

const completedBookingSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["blood", "medicine", "bed", "bloodbank"],
      required: true,
    },

    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    status: {
      type: String,
      enum: ["completed"],
      default: "completed",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: "completed_bookings",
  }
);

completedBookingSchema.pre("save", function (next) {
  if (typeof this.details === "string") {
    try {
      this.details = JSON.parse(this.details);
    } catch {
      this.details = {};
    }
  }

  if (
    (this.type === "blood" || this.type === "bloodbank") &&
    this.details?.bloodGroup
  ) {
    this.details.bloodGroup = this.details.bloodGroup.toUpperCase().trim();
  }

  next();
});

export default mongoose.model("CompletedBooking", completedBookingSchema);
