const router = require("express").Router();
const Player = require("../models/Player");
const Auction = require("../models/Auction");
const auth = require("../middleware/auth");

router.use(auth);

const FIELDS = ["name", "role", "basePrice", "photo"];
const pick = (b) => {
  const data = Object.fromEntries(FIELDS.filter((f) => b[f] !== undefined).map((f) => [f, b[f]]));
  // base price is optional: empty means 0 (no base price)
  if ("basePrice" in data && (data.basePrice === "" || data.basePrice === null)) data.basePrice = 0;
  return data;
};

router.get("/", async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Player.find(filter).populate("soldTo", "name color logo").sort({ createdAt: -1 }));
});

router.post("/", async (req, res) => {
  res.status(201).json(await Player.create(pick(req.body)));
});

router.put("/:id", async (req, res) => {
  const player = await Player.findById(req.params.id);
  if (!player) return res.status(404).json({ message: "Player not found" });
  Object.assign(player, pick(req.body));
  await player.save();
  res.json(player);
});

router.delete("/:id", async (req, res) => {
  const player = await Player.findById(req.params.id);
  if (!player) return res.status(404).json({ message: "Player not found" });
  if (player.status === "sold") return res.status(400).json({ message: "Release this player from the team first" });
  const auction = await Auction.findOne();
  if (auction && String(auction.currentPlayer) === String(player._id))
    return res.status(400).json({ message: "This player is in the auction right now" });
  await player.deleteOne();
  res.json({ message: "Player deleted" });
});

module.exports = router;
