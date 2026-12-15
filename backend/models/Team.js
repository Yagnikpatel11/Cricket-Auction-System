const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Team name is required"], unique: true, trim: true },
    color: { type: String, default: "#16a34a" },
    logo: { type: String, default: "" }, // image link or small uploaded image (data URL)
    totalPurse: { type: Number, required: [true, "Purse is required"], min: [0, "Purse cannot be negative"] },
    purse: { type: Number, default: 0 }, // money left
    maxPlayers: { type: Number, default: 15, min: [1, "Squad size must be at least 1"] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Team", teamSchema);
