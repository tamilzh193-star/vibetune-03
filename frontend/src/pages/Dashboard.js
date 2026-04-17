import { useEffect, useState } from "react";
import API from "../services/api";
import "../App.css";

export default function Dashboard() {
  const [songs, setSongs] = useState([]);

  useEffect(() => {
    API.get("/music/songs")
      .then(res => setSongs(res.data))
      .catch(err => console.log(err));
  }, []);

  return (
    <div>
      <h1>📊 System Dashboard</h1>

      {/* STATS */}
      <div className="grid">
        <div className="card">
          <h2>{songs.length}</h2>
          <p>Total Songs</p>
        </div>

        <div className="card">
          <h2>12</h2>
          <p>Total Users</p>
        </div>

        <div className="card">
          <h2>5</h2>
          <p>Playlists</p>
        </div>

        <div className="card">
          <h2>Active</h2>
          <p>Kafka Status</p>
        </div>
      </div>

      {/* RECENT SONGS */}
      <h2>🎵 Recent Songs</h2>
      <div className="song-grid">
        {songs.map(song => (
          <div className="song-card" key={song._id}>
            <h3>{song.title}</h3>
            <p>{song.artist}</p>

            <audio controls
              src={`http://localhost:4000/music/stream/${song._id}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}