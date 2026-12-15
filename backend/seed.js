// Fills the database with demo teams and players: npm run seed
// WARNING: deletes existing players, teams and auction state.
require("dotenv").config();
const mongoose = require("mongoose");
const Player = require("./models/Player");
const Team = require("./models/Team");
const Auction = require("./models/Auction");

const teams = [
  ["Thunder Kings", "#f59e0b"], ["Royal Strikers", "#3b82f6"],
  ["Green Warriors", "#16a34a"], ["Red Hawks", "#ef4444"],
];
const players = [
  ["Aarav Patel", "Batsman"], ["Vihaan Shah", "Bowler"], ["Kabir Mehta", "All-rounder"], ["Rohan Desai", "Wicketkeeper"],
  ["Arjun Joshi", "Batsman"], ["Dhruv Trivedi", "Bowler"], ["Yash Parmar", "All-rounder"], ["Karan Solanki", "Batsman"],
  ["Jay Thakkar", "Bowler"], ["Dev Chauhan", "Wicketkeeper"], ["Harsh Vora", "All-rounder"], ["Meet Rana", "Bowler"],
  ["Om Bhatt", "Batsman"], ["Smit Gandhi", "All-rounder"], ["Raj Modi", "Bowler"], ["Neel Kapadia", "Batsman"],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/cricket_auction");
  await Promise.all([Player.deleteMany(), Team.deleteMany(), Auction.deleteMany()]);
  await Team.insertMany(teams.map(([name, color]) => ({ name, color, totalPurse: 100000, purse: 100000, maxPlayers: 4 })));
  await Player.insertMany(players.map(([name, role]) => ({ name, role, basePrice: 2000 + Math.floor(Math.random() * 4) * 1000 })));
  console.log("Demo data added: 4 teams, 16 players");
  process.exit(0);
})();
