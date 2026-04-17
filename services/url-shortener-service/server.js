const express = require("express");
const shortid = require("shortid");

const app = express();
app.use(express.json());

const PORT = 4006;

// ✅ In-memory DB (for demo)
const db = {};

// ✅ Create short URL
app.post("/shorten", (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    const code = shortid.generate();
    db[code] = url;

    console.log("🔗 Short URL created:", code, "->", url);

    res.json({ short: code, original: url });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Redirect
app.get("/:code", (req, res) => {
  try {
    const url = db[req.params.code];

    if (!url) {
      return res.status(404).json({ error: "Short URL not found" });
    }

    res.redirect(url);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Health check
app.get("/", (req, res) => {
  res.send("URL Shortener Service Running");
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`🔗 URL Shortener running on port ${PORT}`);
});