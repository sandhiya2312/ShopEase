
import React, { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import "./LoginProducer.css";

export default function LoginProducer() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/api/producers/login", {
        email,
        password
      });

      if (res.data.success) {
        localStorage.setItem("producerId", res.data.producerId);
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("userRole", "producer");

        alert("Producer login successful!");
        navigate("/producer-dashboard");
      } else {
        alert(res.data.message || "Invalid login credentials.");
      }

    } catch (error) {
      console.error("Producer Login Error:", error);

      alert(
        error.response?.data?.message ||
        "Login failed. Please check your email and password."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="producer-login-container">

      <div className="producer-login-card">

        {/* Branding */}
        <div className="producer-login-brand">
          <Link to="/" className="producer-login-logo">
            <span>Shop</span>Ease<span className="producer-login-dot">.</span>
          </Link>

          <span className="producer-login-label">
            PRODUCER PORTAL
          </span>
        </div>

        {/* Heading */}
        <div className="producer-login-heading">
          <div className="producer-login-icon">🏪</div>

          <h2>Welcome Back, Producer!</h2>

          <p>
            Sign in to manage your products,
            track orders and grow your business.
          </p>
        </div>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit}
          className="producer-login-form"
        >

          <div className="producer-login-input-group">
            <label htmlFor="producer-email">Email Address</label>

            <input
              id="producer-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="producer-login-input-group">
            <label htmlFor="producer-password">Password</label>

            <input
              id="producer-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="producer-login-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
            {!loading && <span>→</span>}
          </button>

        </form>

        {/* Signup Link */}
        <p className="producer-login-signup-link">
          Don't have a producer account?
          <Link to="/signup-producer"> Register Now</Link>
        </p>

        {/* Bottom Note */}
        <div className="producer-login-bottom-note">
          <span>✦</span> Grow your business with ShopEase
        </div>

      </div>

    </div>
  );
}
