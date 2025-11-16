import mongoose from "mongoose";

const bloodBankSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: { type: String, required: true, index: true },

    location: { type: String, required: true, index: true },

    contact: { type: String, required: true },

    bloodStock: {
      Aplus: { type: Number, default: 0, min: 0 },
      Aminus: { type: Number, default: 0, min: 0 },
      Bplus: { type: Number, default: 0, min: 0 },
      Bminus: { type: Number, default: 0, min: 0 },
      Oplus: { type: Number, default: 0, min: 0 },
      Ominus: { type: Number, default: 0, min: 0 },
      ABplus: { type: Number, default: 0, min: 0 },
      ABminus: { type: Number, default: 0, min: 0 },
    }
  },
  { timestamps: true }
);

bloodBankSchema.pre("save", function (next) {
  const validKeys = [
    "Aplus", "Aminus", "Bplus", "Bminus",
    "Oplus", "Ominus", "ABplus", "ABminus"
  ];

  for (const key of Object.keys(this.bloodStock)) {
    if (!validKeys.includes(key)) delete this.bloodStock[key];
    if (this.bloodStock[key] < 0) this.bloodStock[key] = 0;
  }

  next();
});

bloodBankSchema.methods.updateStock = function (group, amount) {
  const map = {
    "A+": "Aplus",
    "A-": "Aminus",
    "B+": "Bplus",
    "B-": "Bminus",
    "O+": "Oplus",
    "O-": "Ominus",
    "AB+": "ABplus",
    "AB-": "ABminus",
  };

  const key = map[group.toUpperCase()];
  if (!key) return false;

  this.bloodStock[key] = Math.max(0, (this.bloodStock[key] || 0) + amount);
  return true;
};

export default mongoose.model("BloodBank", bloodBankSchema);
