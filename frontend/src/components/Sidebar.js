import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Home, Upload, ListMusic, LogOut, Disc3, Shield } from "lucide-react";

export default function Sidebar() {
  const [rateLimit, setRateLimit] = useState({ remaining: 200, limit: 200 });
  const [backendStatus, setBackendStatus] = useState("checking");

  useEffect(() => {
    const handleUpdate = (e) => {
      setRateLimit(e.detail);
      setBackendStatus("online");
    };

    const checkBackend = async () => {
      try {
        await fetch("http://localhost:4000/notifications", { method: 'HEAD', mode: 'no-cors' });
        setBackendStatus("online");
      } catch (e) {
        setBackendStatus("offline");
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 10000);

    window.addEventListener("ratelimit-update", handleUpdate);
    return () => {
      window.removeEventListener("ratelimit-update", handleUpdate);
      clearInterval(interval);
    };
  }, []);


  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path ? "nav-item active" : "nav-item";

  return (
    <div className="sidebar">
      <div className="brand">
        <Disc3 size={32} />
        <span>VibeTune</span>
      </div>

      <div className="nav-links">
        <Link to="/" className={isActive("/")}>
          <Home /> Home
        </Link>
        <Link to="/upload" className={isActive("/upload")}>
          <Upload /> Upload
        </Link>
        <Link to="/playlist" className={isActive("/playlist")}>
          <ListMusic /> Playlists
        </Link>
      </div>

      <div style={{ padding: "15px", background: "rgba(255,255,255,0.02)", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.05)", marginBottom: "15px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "600" }}>System Health</p>
          <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "0.7rem", fontWeight: "bold", color: backendStatus === "online" ? "#1db954" : "#ff4d4d" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: backendStatus === "online" ? "#1db954" : "#ff4d4d", display: "inline-block" }}></span>
            {backendStatus.toUpperCase()}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width:"8px", height:"8px", background: backendStatus === "online" ? "var(--accent)" : "#555", borderRadius:"50%" }}></span> API Gateway</div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}><span style={{ width:"8px", height:"8px", background: backendStatus === "online" ? "var(--accent)" : "#555", borderRadius:"50%" }}></span> microservices</div>
        </div>
      </div>


      {/* --- RATE LIMIT VISIBILITY FOR PRESENTER --- */}
      <div style={{ 
        marginTop: "auto", 
        marginBottom: "20px", 
        padding: "15px", 
        background: rateLimit.remaining < 10 ? "rgba(255, 0, 0, 0.1)" : "rgba(29, 185, 84, 0.05)", 
        borderRadius: "8px", 
        border: rateLimit.remaining < 10 ? "1px solid rgba(255, 0, 0, 0.3)" : "1px solid rgba(29, 185, 84, 0.2)",
        transition: "all 0.3s ease"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
          <Shield size={16} color={rateLimit.remaining < 10 ? "#ff4d4d" : "#1db954"} />

          <p style={{ margin: 0, fontSize: "0.75rem", color: rateLimit.remaining < 10 ? "#ff4d4d" : "#1db954", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "700" }}>
            API Security
          </p>
        </div>
        <div style={{ fontSize: "0.85rem", color: "var(--text-primary)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
            <span style={{color: "var(--text-secondary)"}}>Rate Limit:</span>
            <span style={{ fontWeight: "600" }}>{rateLimit.remaining} / {rateLimit.limit}</span>
          </div>
          <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.1)", borderRadius: "3px", overflow: "hidden" }}>
            <div style={{ 
              width: `${(rateLimit.remaining / rateLimit.limit) * 100}%`, 
              height: "100%", 
              background: rateLimit.remaining < 10 ? "#ff4d4d" : "#1db954", 
              transition: "width 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)" 
            }}></div>
          </div>
          <p style={{ fontSize: "0.65rem", color: "var(--text-secondary)", marginTop: "8px", fontStyle: "italic" }}>
            Gatekeeper: Active
          </p>
        </div>
      </div>


      <button onClick={handleLogout} className="logout-btn">
        <LogOut /> Logout
      </button>
    </div>
  );
}