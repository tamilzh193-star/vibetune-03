const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

// ✅ MongoDB connection with error handling
mongoose.connect("mongodb://mongo:27017/playlistdb", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected (playlist-service)"))
.catch(err => console.error("❌ MongoDB error:", err));

// ✅ Schema
const Playlist = mongoose.model("Playlist", {
  name: String,
  songs: [String],
  userId: String
});

// ✅ Create playlist
app.post("/create", async (req, res) => {
  try {
    const playlist = await Playlist.create(req.body);
    res.json(playlist);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Add song to playlist
app.post("/add-song", async (req, res) => {
  try {
    const p = await Playlist.findById(req.body.id);

    if (!p) {
      return res.status(404).json({ error: "Playlist not found" });
    }

    p.songs.push(req.body.songId);
    await p.save();

    res.json({ message: "Song added" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get all playlists
app.get("/", async (req, res) => {
  try {
    const playlists = await Playlist.find();
    res.json(playlists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Start server
app.listen(4003, () => {
  console.log("🎵 Playlist service running on port 4003");
});