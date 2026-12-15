const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Player name is required"], trim: true },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: { values: ["Batsman", "Bowler", "All-rounder", "Wicketkeeper", "None"], message: "Invalid role" },
    },
    // Optional: 0 means "no base price" (the first bid then starts at the bid step)
    basePrice: { type: Number, default: 0, min: [0, "Base price cannot be negative"] },
    photo: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["pending", "sold", "unsold"], default: "pending" },
    soldTo: { type: mongoose.Schema.Types.ObjectId, ref: "Team", default: null },
    soldPrice: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Player", playerSchema);
