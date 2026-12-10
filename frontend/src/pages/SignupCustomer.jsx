
import React, { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import "./SignupCustomer.css";

export default function SignupCustomer() {
  const [form, setForm] = useState({
    cusname: "",
    cusmail: "",
    cusPass: "",
    cusAdd: ""
  });

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post("/api/customers/register", {
        cusname: form.cusname,
        cusmail: form.cusmail,
        cusPass: form.cusPass,
        cusAdd: form.cusAdd
      });

      alert(response.data.message || "Account created successfully!");

      navigate("/login-customer");
    } catch (error) {
      console.error("Customer Signup Error:", error);

      alert(
        error.response?.data?.message ||
        "Signup failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">

      <div className="signup-card">

        {/* Branding */}
        <div className="signup-brand">
          <Link to="/" className="signup-brand-logo">
            <span>Shop</span>Ease<span className="signup-brand-dot">.</span>
          </Link>

          <span className="signup-brand-label">CUSTOMER REGISTRATION</span>
        </div>

        {/* Heading */}
        <div className="signup-heading">
          <div className="signup-icon">✦</div>

          <h2>Create Your Account</h2>

          <p>
            Join ShopEase and enjoy a simple
            and convenient shopping experience.
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="customer-signup-form">

          <div className="signup-input-group">
            <label htmlFor="customer-name">Full Name</label>

            <input
              id="customer-name"
              type="text"
              name="cusname"
              placeholder="Enter your full name"
              value={form.cusname}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="signup-input-group">
            <label htmlFor="customer-signup-email">Email Address</label>

            <input
              id="customer-signup-email"
              type="email"
              name="cusmail"
              placeholder="Enter your email address"
              value={form.cusmail}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="signup-input-group">
            <label htmlFor="customer-signup-password">Password</label>

            <input
              id="customer-signup-password"
              type="password"
              name="cusPass"
              placeholder="Minimum 8 characters"
              value={form.cusPass}
              onChange={handleChange}
              minLength={8}
              autoComplete="new-password"
              required
            />

            <span className="signup-input-hint">
              Password must contain at least 8 characters.
            </span>
          </div>

          <div className="signup-input-group">
            <label htmlFor="customer-address">Address</label>

            <textarea
              id="customer-address"
              name="cusAdd"
              placeholder="Enter your complete address"
              value={form.cusAdd}
              onChange={handleChange}
              rows="3"
              autoComplete="street-address"
              required
            />
          </div>

          <button
            type="submit"
            className="customer-signup-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <span>→</span>}
          </button>

        </form>

        {/* Login Link */}
        <p className="login-link">
          Already have an account?
          <Link to="/login-customer"> Sign In</Link>
        </p>

        {/* Bottom Note */}
        <div className="signup-bottom-note">
          <span>✦</span> Welcome to the ShopEase community
        </div>

      </div>

    </div>
  );
}
