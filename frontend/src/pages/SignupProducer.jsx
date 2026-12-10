
import React, { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import "./SignupProducer.css";

export default function SignupProducer() {
  const [form, setForm] = useState({
    proname: "",
    promail: "",
    proPass: "",
    proAdd: ""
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
      const res = await api.post("/api/producers/register", {
        proname: form.proname,
        promail: form.promail,
        proPass: form.proPass,
        proAdd: form.proAdd
      });

      if (res.data.success) {
        alert("Producer registered successfully!");
        navigate("/login-producer");
      } else {
        alert(res.data.message || "Signup failed.");
      }

    } catch (error) {
      console.error("Producer Signup Error:", error);

      alert(
        error.response?.data?.message ||
        "Signup failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="producer-signup-container">

      <div className="producer-signup-card">

        {/* Branding */}
        <div className="producer-signup-brand">
          <Link to="/" className="producer-signup-logo">
            <span>Shop</span>Ease<span className="producer-signup-dot">.</span>
          </Link>

          <span className="producer-signup-label">
            PRODUCER REGISTRATION
          </span>
        </div>

        {/* Heading */}
        <div className="producer-signup-heading">
          <div className="producer-signup-icon">🏪</div>

          <h2>Join ShopEase as a Producer</h2>

          <p>
            Create your producer account and start
            showcasing your products to customers.
          </p>
        </div>

        {/* Signup Form */}
        <form
          onSubmit={handleSubmit}
          className="producer-signup-form"
        >

          <div className="producer-signup-input-group">
            <label htmlFor="producer-name">Full Name</label>

            <input
              id="producer-name"
              type="text"
              name="proname"
              placeholder="Enter your full name"
              value={form.proname}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div className="producer-signup-input-group">
            <label htmlFor="producer-signup-email">Email Address</label>

            <input
              id="producer-signup-email"
              type="email"
              name="promail"
              placeholder="Enter your email address"
              value={form.promail}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div className="producer-signup-input-group">
            <label htmlFor="producer-signup-password">Password</label>

            <input
              id="producer-signup-password"
              type="password"
              name="proPass"
              placeholder="Minimum 8 characters"
              value={form.proPass}
              onChange={handleChange}
              minLength={8}
              autoComplete="new-password"
              required
            />

            <span className="producer-signup-hint">
              Password must contain at least 8 characters.
            </span>
          </div>

          <div className="producer-signup-input-group">
            <label htmlFor="producer-location">Business Location</label>

            <textarea
              id="producer-location"
              name="proAdd"
              placeholder="Enter your business location"
              value={form.proAdd}
              onChange={handleChange}
              rows="3"
              autoComplete="street-address"
              required
            />
          </div>

          <button
            type="submit"
            className="producer-signup-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Producer Account"}
            {!loading && <span>→</span>}
          </button>

        </form>

        {/* Login Link */}
        <p className="producer-signup-login-link">
          Already registered?
          <Link to="/login-producer"> Sign In</Link>
        </p>

        {/* Bottom Note */}
        <div className="producer-signup-bottom-note">
          <span>✦</span> Build your business with ShopEase
        </div>

      </div>

    </div>
  );
}
