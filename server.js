require("dotenv").config();
const express = require("express");
const multer = require("multer");
const ffmpeg = require("fluent-ffmpeg");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");
if (!fs.existsSync("output")) fs.mkdirSync("output");

const upload = multer({ dest: "uploads/" });

/* ---------- USER (NO LOGIN) ---------- */
app.post("/convert", upload.single("media"), (req, res) => {
  const out = `output/${Date.now()}.mp4`;
  ffmpeg(req.file.path)
    .save(out)
    .on("end", () => res.download(out));
});

/* ---------- ADMIN LOGIN ---------- */
app.post("/admin/login", (req, res) => {
  const { gmail, siteKey } = req.body;

  if (
    gmail !== process.env.ADMIN_GMAIL ||
    siteKey !== process.env.ADMIN_SITE_KEY
  ) {
    return res.status(403).send("Denied");
  }

  const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, {
    expiresIn: "30d"
  });

  res.json({ token });
});

/* ---------- ADMIN DATA ---------- */
app.get("/admin/data", (req, res) => {
  try {
    jwt.verify(req.headers.authorization, process.env.JWT_SECRET);
    res.json({
      status: "Running",
      users: "Public access",
      mode: "No-login system"
    });
  } catch {
    res.sendStatus(403);
  }
});

app.listen(3000, () =>
  console.log("Server running on port 3000")
);
