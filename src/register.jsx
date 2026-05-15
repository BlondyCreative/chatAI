import React, { useState } from "react";
import "./login.css";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const navigate = useNavigate();
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("All fields are required");
      return;
    }

    try {
      const response = await fetch("http://localhost:5001/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Registration failed");
        return;
      }

      // Save user
      localStorage.setItem("user", JSON.stringify(data.user));

      window.location.href = "/login";
    } catch (err) {
      console.error("Registration error:", err);
      alert(
        "Cannot connect to server. Make sure backend is running on port 5001",
      );
    }
  };

  return (
    <div className="login-page">
      {/* LEFT SIDE IMAGE */}
      <div className="hero-section">
      
        <div className="hero-text">
          <h1>Unlock the power</h1>
          <p>Your intelligent companion for smarter work.</p>
          <p>
            Get instant answers, draft content, and solve complex problems in
            seconds.
          </p>
        </div>

        <img src="../src/assets/login.jpeg" alt="Hero" className="hero-image" />
      </div>

      {/* RIGHT SIDE FORM */}
      <div className="form-section">
        <div className="form-container">
          <button className="sign-in-top" onClick={() => navigate("/login")}>
            Login
          </button>

          <h2>Welcome Back to Realnest!</h2>
          <p className="subtitle">Sign in your account</p>

          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label>Name</label>
              <div className="password-input">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <div className="input-group">
              <label>Your Email</label>
              <input
                type="email"
                value={email}
                placeholder="Enter your email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="eye-icon"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                />
                Remember Me
              </label>

              <a href="#" className="forgot">
                Forgot Password?
              </a>
            </div>

            <button type="submit" className="login-btn">
              Sign In
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
