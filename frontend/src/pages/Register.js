import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { Disc3, UserPlus } from "lucide-react";
import "../App.css";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await API.post("/users/register", { username, email, password });
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      alert("Registration failed: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "20px" }}>
          <Disc3 size={48} color="var(--accent)" />
        </div>
        <h1>Create Account</h1>
        <p className="subtitle">Sign up for VibeTune</p>
        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label className="input-label">What should we call you?</label>
            <input 
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input"
              required 
            />
          </div>
          <div className="input-group">
            <label className="input-label">What's your email?</label>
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
            <label className="input-label">Create a password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              required 
            />
          </div>
          <button type="submit" className="btn-primary" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "10px", marginTop: "10px" }}>
            <UserPlus size={20} /> Sign Up
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: "25px", color: "var(--text-secondary)", fontSize: "0.95rem" }}>
          Already have an account? <Link to="/login" style={{ color: "var(--text-primary)", fontWeight: "600", textDecoration: "none" }}>Log in here</Link>
        </p>
      </div>
    </div>
  );
}