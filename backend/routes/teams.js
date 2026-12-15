const router = require("express").Router();
const Team = require("../models/Team");
const Player = require("../models/Player");
const auth = require("../middleware/auth");

router.use(auth);

const squadSize = (teamId) => Player.countDocuments({ soldTo: teamId, status: "sold" });

// Teams with their squads
router.get("/", async (req, res) => {
  const [teams, sold] = await Promise.all([Team.find().sort({ name: 1 }), Player.find({ status: "sold" })]);
  res.json(teams.map((t) => ({
    ...t.toObject(),
    squad: sold.filter((p) => String(p.soldTo) === String(t._id)),
  })));
});

router.post("/", async (req, res) => {
  const { name, color, logo, totalPurse, maxPlayers } = req.body;
  res.status(201).json(await Team.create({ name, color, logo, totalPurse, maxPlayers, purse: totalPurse }));
});

router.put("/:id", async (req, res) => {
  const team = await Team.findById(req.params.id);
  if (!team) return res.status(404).json({ message: "Team not found" });
  const { name, color, logo, totalPurse, maxPlayers } = req.body;

  if (totalPurse !== undefined) {
    const diff = Number(totalPurse) - team.totalPurse;
    if (team.purse + diff < 0) return res.status(400).json({ message: "Purse is less than what the team already spent" });
    team.purse += diff;
    team.totalPurse = Number(totalPurse);
  }
  if (maxPlayers !== undefined) {
    if (Number(maxPlayers) < (await squadSize(team._id)))
      return res.status(400).json({ message: "Squad size is smaller than players already bought" });
    team.maxPlayers = Number(maxPlayers);
  }
  if (name !== undefined) team.name = name;
  if (color !== undefined) team.color = color;
  if (logo !== undefined) team.logo = logo;
  await team.save();
  res.json(team);
});

router.delete("/:id", async (req, res) => {
  if ((await squadSize(req.params.id)) > 0)
    return res.status(400).json({ message: "Release this team's players before deleting it" });
  const team = await Team.findByIdAndDelete(req.params.id);
  if (!team) return res.status(404).json({ message: "Team not found" });
  res.json({ message: "Team deleted" });
});

module.exports = router;
