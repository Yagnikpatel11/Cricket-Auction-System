require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

for (const key of ["JWT_SECRET", "ADMIN_USERNAME", "ADMIN_PASSWORD"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in backend/.env`);
    process.exit(1);
  }
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "6mb" })); // uploaded photos/logos are sent as small images

app.get("/", (req, res) => res.json({ status: "Cricket auction API is running" }));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/players", require("./routes/players"));
app.use("/api/teams", require("./routes/teams"));
app.use("/api/auction", require("./routes/auction"));

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

// One place for all errors (Express 5 sends async errors here automatically)
app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") return res.status(413).json({ message: "Image is too large" });
  if (err.code === 11000) return res.status(409).json({ message: "A team with this name already exists" });
  if (err.name === "ValidationError")
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(", ") });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid ID" });
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/cricket_auction")
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT || 5000, () => console.log("Server running on port " + (process.env.PORT || 5000)));
  })
  .catch((err) => { console.error("DB connection failed:", err.message); process.exit(1); });
