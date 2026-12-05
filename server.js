require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const app = express();
app.use(express.json());
app.use(express.static("public"));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(e => console.log("DB error:", e.message));

const token = u => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const auth = (req, res, next) => {
  try {
    const t = (req.headers.authorization || "").split(" ")[1];
    req.uid = jwt.verify(t, process.env.JWT_SECRET).id;
    next();
  } catch { res.status(401).json({ error: "Please log in" }); }
};

// public list: no emails or passwords
app.get("/api/profiles", async (req, res) => {
  res.json(await User.find({}, "name age job field drink smoke diet"));
});

app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ error: "Fill all fields (password: 6+ characters)" });
    if (await User.findOne({ email }))
      return res.status(400).json({ error: "Email already registered" });
    const u = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    res.json({ token: token(u) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post("/api/login", async (req, res) => {
  try {
    const u = await User.findOne({ email: req.body.email });
    if (!u || !(await bcrypt.compare(req.body.password || "", u.password || "")))
      return res.status(400).json({ error: "Wrong email or password" });
    res.json({ token: token(u) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get("/api/me", auth, async (req, res) => {
  res.json(await User.findById(req.uid, "name email age job field drink smoke diet"));
});

app.put("/api/me", auth, async (req, res) => {
  const { age, job, field, drink, smoke, diet } = req.body;
  await User.findByIdAndUpdate(req.uid, { age, job, field, drink, smoke, diet });
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Running on port " + PORT));
// ---------- matching ----------
const W = { smoke: 20, drink: 20, diet: 20, age: 15, field: 15, job: 10 };
const lvl = { drink: ["Never","Occasionally","Drinks"], smoke: ["Non-smoker","Occasionally","Smoker"] };
const ages = ["18-22","23-27","28-35","35+"];
function sim(k, a, b) {
  if (k === "drink" || k === "smoke") { const d = Math.abs(lvl[k].indexOf(a) - lvl[k].indexOf(b)); return d === 0 ? 1 : d === 1 ? 0.5 : 0; }
  if (k === "diet") return (a === b || a === "No preference" || b === "No preference") ? 1 : 0;
  if (k === "age") { const d = Math.abs(ages.indexOf(a) - ages.indexOf(b)); return d === 0 ? 1 : d === 1 ? 0.5 : 0; }
  return a === b ? 1 : 0;
}
app.get("/api/match", auth, async (req, res) => {
  const me = await User.findById(req.uid);
  const keys = Object.keys(W);
  if (!me || keys.some(k => !me[k]))
    return res.status(400).json({ error: "Save your profile first" });
  const must = (req.query.must || "").split(",").filter(Boolean);
  const others = await User.find({ _id: { $ne: me._id } }, "name age job field drink smoke diet");
  const matches = others
    .filter(c => keys.every(k => c[k]))
    .filter(c => must.every(k => sim(k, me[k], c[k]) === 1))
    .map(c => {
      let t = 0; const parts = {};
      keys.forEach(k => { const s = sim(k, me[k], c[k]); parts[k] = s; t += W[k] * s; });
      return { name: c.name, age: c.age, job: c.job, field: c.field, drink: c.drink, smoke: c.smoke, diet: c.diet, parts, score: Math.round(t) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  res.json({ me: { name: me.name, age: me.age, job: me.job, field: me.field, drink: me.drink, smoke: me.smoke, diet: me.diet }, matches });
});