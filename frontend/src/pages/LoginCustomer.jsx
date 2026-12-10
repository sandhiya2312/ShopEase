
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./LoginCustomer.css";

export default function LoginCustomer() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/customers/login",
        {
          email,
          password
        }
      );

      if (res.data.success) {
        localStorage.setItem("customerId", res.data.customerId);
        localStorage.setItem("customerToken", res.data.token);
        localStorage.setItem("userRole", "customer");

        alert("Login successful!");
        navigate("/customer-dashboard");
      } else {
        alert(res.data.message || "Invalid login credentials.");
      }
    } catch (err) {
      console.error("Customer Login Error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to connect to server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">

      <div className="login-card">

        {/* Branding */}
        <div className="login-brand">
          <Link to="/" className="login-brand-logo">
            <span>Shop</span>Ease<span className="login-brand-dot">.</span>
          </Link>
          <span className="login-brand-label">CUSTOMER PORTAL</span>
        </div>

        {/* Heading */}
        <div className="login-heading">
          <div className="login-icon">♙</div>

          <h2>Welcome Back!</h2>

          <p>
            Sign in to your account and continue
            discovering amazing products.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="customer-login-form">

          <div className="login-input-group">
            <label htmlFor="customer-email">Email Address</label>

            <input
              id="customer-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="login-input-group">
            <label htmlFor="customer-password">Password</label>

            <input
              id="customer-password"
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
            className="customer-login-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
            {!loading && <span>→</span>}
          </button>

        </form>

        {/* Signup Link */}
        <p className="signup-link">
          Don't have an account?
          <Link to="/signup-customer"> Create Account</Link>
        </p>

        {/* Bottom Note */}
        <div className="login-bottom-note">
          <span>✦</span> Shopping made simple with ShopEase
        </div>

      </div>

    </div>
  );
}
