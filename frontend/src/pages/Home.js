import React, { useEffect, useState } from "react";
import API from "../services/api";
import SongCard from "../components/SongCard";
import Sidebar from "../components/Sidebar";
import ActivityFeed from "../components/ActivityFeed";
import "../App.css";

export default function Home() {
  const [songs, setSongs] = useState([]);
  const [users, setUsers] = useState(0);
  const [playlists, setPlaylists] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/music/songs").catch(err => { console.error("Music fetch failed:", err); return { data: [] }; }),
      API.get("/users").catch(err => { console.error("Users fetch failed:", err); return { data: [] }; }),
      API.get("/playlists").catch(err => { console.error("Playlists fetch failed:", err); return { data: [] }; })
    ]).then(([songsRes, usersRes, playlistsRes]) => {
      setSongs(songsRes.data);
      setUsers(usersRes.data.length);
      setPlaylists(playlistsRes.data.length);
    }).finally(() => {
      setLoading(false);
    });
  }, []);


  return (
    <div className="app">
      <Sidebar />

      <div className="main-content">
        <div className="header">
          <h1 className="header-title">Good Evening</h1>
          <div className="user-profile">
            <div className="avatar">A</div>
            <span className="user-name">Admin</span>
          </div>
        </div>

        {/* STATS */}
        <div className="grid">
          <div className="stat-card">
            <h2>{loading ? "-" : songs.length}</h2>
            <p>Total Tracks</p>
          </div>
          <div className="stat-card">
            <h2>{loading ? "-" : users}</h2>
            <p>Active Users</p>
          </div>
          <div className="stat-card">
            <h2>{loading ? "-" : playlists}</h2>
            <p>Playlists Created</p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "30px", marginTop: "40px" }}>
          {/* MAIN CONTENT (SONGS) */}
          <div style={{ flex: 2 }}>
            <h2 className="section-title" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span>Made For You</span>
              <span style={{ fontSize: "0.75rem", background: "rgba(29, 185, 84, 0.2)", color: "var(--accent)", padding: "4px 8px", borderRadius: "12px", border: "1px solid rgba(29,185,84,0.3)" }}>Powered by Music Service</span>
            </h2>
            
            {loading ? (
              <p style={{ color: "var(--text-secondary)" }}>Loading tracks...</p>
            ) : songs.length === 0 ? (
              <p style={{ color: "var(--text-secondary)" }}>No songs available. Go to Upload to add some.</p>
            ) : (
              <div className="song-grid">
                {songs.map(song => (
                  <SongCard key={song._id} song={song} />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR (ACTIVITY) */}
          <div style={{ flex: 1, minWidth: "300px" }}>
            <h2 className="section-title" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span>Friend Activity</span>
              <span style={{ fontSize: "0.75rem", background: "rgba(100, 100, 255, 0.2)", color: "#8c8cff", padding: "4px 8px", borderRadius: "12px", border: "1px solid rgba(100,100,255,0.3)" }}>Kafka Notification Service</span>
            </h2>
            <ActivityFeed />
          </div>
        </div>
      </div>
    </div>
  );
}