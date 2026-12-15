const router = require("express").Router();
const Auction = require("../models/Auction");
const Player = require("../models/Player");
const Team = require("../models/Team");
const auth = require("../middleware/auth");

router.use(auth);

const bad = (res, message) => res.status(400).json({ message });
const getState = async () => (await Auction.findOne()) || (await Auction.create({}));

const clear = (s) => { s.currentPlayer = null; s.currentBid = 0; s.leadingTeam = null; s.bids = []; };

// If only ONE team still has free squad slots, the other teams are full.
// Returns that team and how many slots it has left (otherwise null).
async function lastTeamInfo() {
  const [teams, counts] = await Promise.all([
    Team.find(),
    Player.aggregate([{ $match: { status: "sold" } }, { $group: { _id: "$soldTo", n: { $sum: 1 } } }]),
  ]);
  if (teams.length < 2) return null;
  const bought = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  const open = teams.filter((t) => (bought[String(t._id)] || 0) < t.maxPlayers);
  if (open.length !== 1) return null;
  return { team: open[0], slots: open[0].maxPlayers - (bought[String(open[0]._id)] || 0) };
}

// Every action ends by sending the fresh auction state to the screen
async function send(res, extra = {}) {
  const state = await getState();
  await state.populate(["currentPlayer", "leadingTeam", "bids.team"]);
  const [pending, sold, unsold] = await Promise.all(
    ["pending", "sold", "unsold"].map((s) => Player.countDocuments({ status: s }))
  );
  let lastTeam = null;
  if (!state.currentPlayer && pending + unsold > 0) {
    const info = await lastTeamInfo();
    if (info) lastTeam = { team: info.team, slots: info.slots, remaining: pending + unsold };
  }
  res.json({ ...state.toObject(), counts: { pending, sold, unsold }, lastTeam, ...extra });
}

// First bid = base price. With no base price, the first bid = the bid step.
const firstBid = (state) => (state.currentBid > 0 ? state.currentBid : state.increment);

router.get("/state", (req, res) => send(res));

// Start a player (random waiting player, or a chosen waiting/unsold player)
router.post("/start", async (req, res) => {
  const state = await getState();
  if (state.currentPlayer) return bad(res, "Finish the current player first");
  let player;
  if (req.body?.playerId) player = await Player.findOne({ _id: req.body.playerId, status: { $in: ["pending", "unsold"] } });
  else [player] = await Player.aggregate([{ $match: { status: "pending" } }, { $sample: { size: 1 } }]);
  if (!player) return bad(res, req.body?.playerId ? "This player cannot be started" : "No waiting players left");
  // a retried unsold player becomes a normal waiting player again
  await Player.updateOne({ _id: player._id }, { status: "pending" });
  state.currentPlayer = player._id;
  state.currentBid = player.basePrice || 0;
  state.leadingTeam = null;
  state.bids = [];
  await state.save();
  await send(res);
});

// A team bids. First bid = base price, then + increment each time.
router.post("/bid", async (req, res) => {
  const state = await getState();
  if (!state.currentPlayer) return bad(res, "No player is being auctioned");
  const team = await Team.findById(req.body.teamId);
  if (!team) return res.status(404).json({ message: "Team not found" });
  if (String(state.leadingTeam) === String(team._id)) return bad(res, `${team.name} already has the highest bid`);

  const amount = state.bids.length ? state.currentBid + state.increment : firstBid(state);
  if ((await Player.countDocuments({ soldTo: team._id, status: "sold" })) >= team.maxPlayers)
    return bad(res, `${team.name} squad is full`);
  if (team.purse < amount) return bad(res, `${team.name} does not have enough purse`);

  state.currentBid = amount;
  state.leadingTeam = team._id;
  state.bids.push({ team: team._id, amount });
  await state.save();
  await send(res);
});

router.post("/undo-bid", async (req, res) => {
  const state = await getState();
  if (!state.bids.length) return bad(res, "No bids to undo");
  state.bids.pop();
  const last = state.bids[state.bids.length - 1];
  if (last) {
    state.currentBid = last.amount;
    state.leadingTeam = last.team;
  } else {
    state.currentBid = (await Player.findById(state.currentPlayer)).basePrice || 0;
    state.leadingTeam = null;
  }
  await state.save();
  await send(res);
});

router.post("/sold", async (req, res) => {
  const state = await getState();
  if (!state.currentPlayer || !state.leadingTeam) return bad(res, "Place a bid before marking sold");
  const [player, team] = await Promise.all([Player.findById(state.currentPlayer), Team.findById(state.leadingTeam)]);
  if (team.purse < state.currentBid) return bad(res, "Team does not have enough purse");
  player.status = "sold";
  player.soldTo = team._id;
  player.soldPrice = state.currentBid;
  team.purse -= state.currentBid;
  await Promise.all([player.save(), team.save()]);
  clear(state);
  await state.save();
  await send(res);
});

router.post("/unsold", async (req, res) => {
  const state = await getState();
  if (!state.currentPlayer) return bad(res, "No player is being auctioned");
  await Player.findByIdAndUpdate(state.currentPlayer, { status: "unsold" });
  clear(state);
  await state.save();
  await send(res);
});

// Cancel: put the player back without marking unsold
router.post("/skip", async (req, res) => {
  const state = await getState();
  clear(state);
  await state.save();
  await send(res);
});

router.put("/settings", async (req, res) => {
  const increment = Number(req.body.increment);
  if (!(increment >= 1)) return bad(res, "Increment must be at least 1");
  const state = await getState();
  state.increment = increment;
  await state.save();
  await send(res);
});

// Take a sold player back from a team (refunds the purse)
router.post("/release/:playerId", async (req, res) => {
  const player = await Player.findById(req.params.playerId);
  if (!player || player.status !== "sold") return bad(res, "This player is not sold");
  const team = await Team.findById(player.soldTo);
  if (team) { team.purse += player.soldPrice; await team.save(); }
  player.status = "pending";
  player.soldTo = null;
  player.soldPrice = 0;
  await player.save();
  res.json({ message: "Player released" });
});

// Put ONE unsold player back into the waiting pool
router.post("/requeue/:playerId", async (req, res) => {
  const player = await Player.findById(req.params.playerId);
  if (!player || player.status !== "unsold") return bad(res, "This player is not unsold");
  player.status = "pending";
  await player.save();
  await send(res);
});

// Only one team has free slots left: it receives the remaining players at their base price
router.post("/assign-remaining", async (req, res) => {
  const state = await getState();
  if (state.currentPlayer) return bad(res, "Finish the current player first");
  const info = await lastTeamInfo();
  if (!info) return bad(res, "More than one team still has free slots");
  const team = info.team;
  const players = await Player.find({ status: { $in: ["pending", "unsold"] } }).sort({ createdAt: 1 });
  let slots = info.slots, given = 0, skipped = 0;
  for (const p of players) {
    if (slots <= 0) break;
    const price = p.basePrice || 0;
    if (price > team.purse) { skipped++; continue; } // team cannot afford this one
    p.status = "sold"; p.soldTo = team._id; p.soldPrice = price;
    team.purse -= price; slots--; given++;
    await p.save();
  }
  await team.save();
  if (!given) return bad(res, `${team.name} cannot afford any remaining player`);
  const left = players.length - given;
  const message = `${given} player${given > 1 ? "s" : ""} given to ${team.name}` +
    (left ? ` · ${left} could not be placed (no slot or purse left)` : "");
  await send(res, { message });
});

router.post("/requeue-unsold", async (req, res) => {
  await Player.updateMany({ status: "unsold" }, { status: "pending" });
  await send(res);
});

// Start everything over (players back to pending, purses refilled)
router.post("/reset", async (req, res) => {
  await Player.updateMany({}, { status: "pending", soldTo: null, soldPrice: 0 });
  for (const t of await Team.find()) { t.purse = t.totalPurse; await t.save(); }
  const state = await getState();
  clear(state);
  await state.save();
  await send(res);
});

module.exports = router;
