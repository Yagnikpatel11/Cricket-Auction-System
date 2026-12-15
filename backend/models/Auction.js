const mongoose = require("mongoose");

// Only one document of this model exists: the live state of the auction.
const auctionSchema = new mongoose.Schema({
  currentPlayer: { type: mongoose.Schema.Types.ObjectId, ref: "Player", default: null },
  currentBid: { type: Number, default: 0 },
  leadingTeam: { type: mongoose.Schema.Types.ObjectId, ref: "Team", default: null },
  bids: [{ team: { type: mongoose.Schema.Types.ObjectId, ref: "Team" }, amount: Number }],
  increment: { type: Number, default: 1000, min: [1, "Increment must be at least 1"] },
});

module.exports = mongoose.model("Auction", auctionSchema);
