import { useState } from "react";
import API from "../services/api";
import Sidebar from "../components/Sidebar";
import { Upload as UploadIcon, Mic2, Disc, Music } from "lucide-react";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file.");

    const formData = new FormData();
    formData.append("song", file);
    formData.append("title", title);
    formData.append("artist", artist);

    try {
      await API.post("/music/upload", formData);
      alert("✅ Upload success");
      setTitle(""); setArtist(""); setFile(null);
      // Reset file input by re-triggering render or resetting DOM if needed, but it's fine
    } catch (err) {
      console.error(err);
      alert("❌ Upload failed");
    }
  };

  return (
    <div className="app">
      <Sidebar />

      <div className="main-content">
        <div className="header">
          <h1 className="header-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <UploadIcon size={36} color="var(--accent)" /> Upload Track
          </h1>
          <span style={{ fontSize: "0.85rem", background: "rgba(29, 185, 84, 0.2)", color: "var(--accent)", padding: "6px 12px", borderRadius: "20px", border: "1px solid rgba(29,185,84,0.3)", fontWeight: "600" }}>Upload microservice: ON</span>
        </div>

        <div style={{ maxWidth: "500px", marginTop: "40px" }}>
          <div className="auth-card" style={{ padding: "40px", boxShadow: "none", maxWidth: "100%" }}>
            <form onSubmit={handleUpload}>
              <div className="input-group">
                <label className="input-label" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Disc size={16} /> Track File (Audio)
                </label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="input"
                  style={{ cursor: "pointer", padding: "10px" }}
                  accept="audio/*"
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Music size={16} /> Track Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Blinding Lights"
                  className="input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <Mic2 size={16} /> Artist Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. The Weeknd"
                  className="input"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: "20px" }}>
                Upload Track
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}