import { useState, useEffect } from "react";
import API from "../services/api";
import { Heart, Share2, Play, Music } from "lucide-react";

export default function SongCard({ song }) {
  const [likes, setLikes] = useState(0);
  const [loading, setLoading] = useState(false);
  const [shortUrl, setShortUrl] = useState("");
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    API.get(`/social/likes/${song._id}`)
      .then(res => setLikes(res.data.count))
      .catch(err => console.error("Could not load likes:", err));
  }, [song._id]);

  const handleLike = async (e) => {
    e.stopPropagation();
    try {
      setLoading(true);
      await API.post("/social/like", {
        songId: song._id,
        userId: "user123" // Hardcoded for now
      });
      setLikes(prev => prev + 1);
    } catch (err) {
      console.error("Like error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    if (shortUrl) {
      navigator.clipboard.writeText(shortUrl);
      alert("Copied short URL to clipboard!");
      return;
    }

    try {
      setSharing(true);
      const originalUrl = `http://localhost:3000/song/${song._id}`;
      const res = await API.post("/url/shorten", { url: originalUrl });
      const newUrl = `http://localhost:4000/url/${res.data.short}`;
      setShortUrl(newUrl);
      navigator.clipboard.writeText(newUrl);
      alert("Generated and copied short URL: " + newUrl);
    } catch (err) {
      console.error("Share error:", err);
      alert("Failed to generate short URL.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="song-card">
      <div className="song-cover-container">
        {song.coverUrl ? (
          <img src={song.coverUrl} alt="Cover" className="song-cover-img" />
        ) : (
          <Music size={48} className="song-cover-fallback" />
        )}
        <button className="play-hover-btn">
          <Play size={24} fill="currentColor" />
        </button>
      </div>

      <div className="song-info">
        <h4 className="song-title" title={song.title}>{song.title}</h4>
        <p className="song-artist" title={song.artist}>{song.artist}</p>
      </div>

      <audio controls controlsList="nodownload">
        <source src={`http://localhost:4000/music/stream/${song._id}`} />
      </audio>

      <div className="song-actions">
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={handleLike} disabled={loading} className="action-btn like">
            <Heart size={18} fill={likes > 0 ? "currentColor" : "none"} /> {likes > 0 ? likes : ""}
          </button>
          
          <button onClick={handleShare} disabled={sharing} className={`action-btn ${shortUrl ? "share active" : ""}`}>
            <Share2 size={18} /> {shortUrl ? "Linked" : ""}
          </button>
        </div>
      </div>
      
      {shortUrl && (
        <div style={{ marginTop: "10px", fontSize: "0.75rem", color: "var(--accent)", background: "rgba(29, 185, 84, 0.1)", padding: "5px", borderRadius: "4px", textAlign: "center", overflow: "hidden", textOverflow: "ellipsis" }}>
          {shortUrl}
        </div>
      )}
    </div>
  );
}