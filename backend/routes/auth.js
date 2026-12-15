const router = require("express").Router();
const jwt = require("jsonwebtoken");

// Single admin: credentials live in .env
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username !== process.env.ADMIN_USERNAME || password !== process.env.ADMIN_PASSWORD)
    return res.status(401).json({ message: "Wrong username or password" });
  res.json({ token: jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "12h" }) });
});

module.exports = router;
