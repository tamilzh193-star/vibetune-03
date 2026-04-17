import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import API from "../services/api";
import { ListMusic, PlusCircle, Music } from "lucide-react";

export default function Playlist() {
  const [name, setName] = useState("");
  const [playlists, setPlaylists] = useState([]);

  useEffect(() => {
    API.get("/playlists")
      .then(res => setPlaylists(res.data))
      .catch(err => console.error("Error fetching playlists:", err));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const res = await API.post("/playlists/create", { name, userId: "user123" });
      setPlaylists([...playlists, res.data]);
      setName("");
      alert("Playlist created!");
    } catch (err) {
      console.error(err);
      alert("Failed to create playlist");
    }
  };

  return (
    <div className="app">
      <Sidebar />

      <div className="main-content">
        <div className="header">
          <h1 className="header-title" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <ListMusic size={36} color="var(--accent)" /> Playlists
          </h1>
          <span style={{ fontSize: "0.85rem", background: "rgba(255, 165, 0, 0.2)", color: "orange", padding: "6px 12px", borderRadius: "20px", border: "1px solid rgba(255,165,0,0.3)", fontWeight: "600" }}>Playlist Service: ON</span>
        </div>

        <div style={{ maxWidth: "600px" }}>
          <div className="auth-card" style={{ padding: "30px", boxShadow: "none", marginBottom: "40px", maxWidth: "100%" }}>
            <h2 style={{ marginTop: 0, marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px", fontSize: "1.2rem" }}>
              <PlusCircle size={20} /> Create New Playlist
            </h2>
            <form onSubmit={handleCreate} style={{ display: "flex", gap: "15px", alignItems: "flex-end" }}>
              <div className="input-group" style={{ marginBottom: 0, flex: 1 }}>
                <input
                  type="text"
                  placeholder="e.g. Chill Vibes 2026"
                  className="input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: "auto", padding: "14px 30px" }}>Create</button>
            </form>
          </div>

          <h2 className="section-title">Your Playlists</h2>
          {playlists.length === 0 ? (
            <div style={{ background: "rgba(255,255,255,0.02)", padding: "40px", borderRadius: "12px", textAlign: "center", color: "var(--text-secondary)" }}>
              No playlists created yet. Start organizing your music above!
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "15px" }}>
              {playlists.map((p, i) => (
                <div key={i} style={{ background: "var(--bg-card)", padding: "20px", borderRadius: "12px", display: "flex", alignItems: "center", gap: "20px", transition: "0.3s", cursor: "pointer" }}
                     onMouseOver={(e) => e.currentTarget.style.background = "var(--bg-hover)"}
                     onMouseOut={(e) => e.currentTarget.style.background = "var(--bg-card)"}>
                  <div style={{ width: "60px", height: "60px", background: "#282828", borderRadius: "8px", display: "flex", justifyContent: "center", alignItems: "center" }}>
                    <Music size={24} color="#777" />
                  </div>
                  <div>
                    <h3 style={{ margin: "0 0 5px 0", color: "var(--text-primary)", fontSize: "1.1rem" }}>{p.name}</h3>
                    <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.9rem" }}>0 tracks</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}