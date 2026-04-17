const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const fs = require("fs");
const redis = require("redis");

const app = express();
app.use(express.json());

// ✅ MongoDB connection (with error handling)
mongoose.connect("mongodb://mongo:27017/musicdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected (music-service)"))
.catch(err => console.error("❌ MongoDB error:", err));

// ✅ Redis connection (with error handling)
const client = redis.createClient({ url: "redis://redis:6379" });

client.on("error", (err) => console.error("❌ Redis error:", err));

(async () => {
  await client.connect();
  console.log("✅ Redis connected (music-service)");
})();

// ✅ Schema
const Song = mongoose.model("Song", {
  title: String,
  artist: String,
  filePath: String
});

// ✅ Multer upload
const upload = multer({ dest: "uploads/" });

// ✅ Upload song
app.post("/upload", upload.single("song"), async (req, res) => {
  try {
    const song = await Song.create({
      title: req.body.title,
      artist: req.body.artist,
      filePath: req.file.path
    });

    // 🔥 Clear cache when new song added
    await client.del("songs");

    res.json(song);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get songs (with cache)
app.get("/songs", async (req, res) => {
  try {
    const cache = await client.get("songs");

    if (cache) {
      console.log("⚡ Cache hit");
      return res.json(JSON.parse(cache));
    }

    console.log("📦 Fetching from DB");
    const songs = await Song.find();

    await client.set("songs", JSON.stringify(songs), { EX: 60 });

    res.json(songs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Stream song
app.get("/stream/:id", async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ error: "Song not found" });
    }

    if (!fs.existsSync(song.filePath)) {
      return res.status(404).json({ error: "Audio file is missing from the server storage." });
    }

    const stream = fs.createReadStream(song.filePath);
    stream.on("error", (err) => {
      console.error("Stream error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to stream audio file." });
      }
    });

    stream.pipe(res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Start server
app.listen(4002, () => {
  console.log("🎵 Music service running on port 4002");
});