import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { Disc3, LogIn } from "lucide-react";
import "../App.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/users/login", { email, password });
      localStorage.setItem("token", res.data.token);
      navigate("/");
    } catch (err) {
      alert("Login failed: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
          <Disc3 size={48} color="var(--accent)" />
        </div>
        <h1>Welcome Back</h1>
        <p className="subtitle">Sign in to VibeTune to continue</p>
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="input-label">Email address</label>
            <input 
              type="email" 
              placeholder="name@domain.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              required 
            />
          </div>
          <div className="input-group">
            <label className="input-label">Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              required 
            />
          </div>
          <button type="submit" className="btn-primary" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "10px" }}>
            <LogIn size={20} /> Sign In
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: "25px", color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          Don't have an account? <Link to="/register" style={{ color: "var(--text-primary)", fontWeight: "600", textDecoration: "none" }}>Sign up for VibeTune</Link>
        </p>
      </div>
    </div>
  );
}