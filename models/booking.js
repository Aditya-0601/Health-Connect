import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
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
      index: true,
    },

    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed"],
      default: "pending",
      index: true,
    },

    rejectionReason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

bookingSchema.pre("save", function (next) {
  const bloodTypes = ["blood", "bloodbank"];

  if (bloodTypes.includes(this.type)) {
    if (this.details?.bloodGroup) {
      this.details.bloodGroup = this.details.bloodGroup.toUpperCase().trim();
    }
  }

  if (!this.details) this.details = {};

  next();
});

export default mongoose.model("Booking", bookingSchema);
