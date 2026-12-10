
import { Link } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import "./Navbar.css";

const Navbar = () => {
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <nav className="navbar">

      {/* Logo */}
      <Link
        to="/"
        className="navbar-logo"
        onClick={() => setAccountOpen(false)}
      >
        <span className="logo-highlight">Shop</span>Ease
        <span className="logo-dot">.</span>
      </Link>

      {/* Right Navigation */}
      <div className="navbar-actions">

        {/* Account Dropdown */}
        <div className="account-wrapper" ref={accountRef}>

          <button
            className={`signin-button ${accountOpen ? "active" : ""}`}
            type="button"
            onClick={() => setAccountOpen(!accountOpen)}
            aria-expanded={accountOpen}
          >
            <span className="signin-icon">♙</span>
            <span>Sign In</span>
            <span className={`dropdown-arrow ${accountOpen ? "rotate" : ""}`}>
              ▾
            </span>
          </button>

          {accountOpen && (
            <div className="account-menu">

              {/* Dropdown Header */}
              <div className="account-menu-header">
               

                <div>
                  <h3>Welcome to ShopEase!</h3>
                  <p>Your shopping journey starts here.</p>
                </div>
              </div>

              {/* Customer */}
              <div className="account-option">

                <div className="account-option-heading">
                  <span className="option-icon customer-icon">🛍️</span>

                  <div>
                    <h4>Customer</h4>
                    <p>Discover and shop products</p>
                  </div>
                </div>

                <Link
                  to="/login-customer"
                  onClick={() => setAccountOpen(false)}
                >
                  <span>Customer Login</span>
                  <span className="menu-arrow">›</span>
                </Link>

                <Link
                  to="/signup-customer"
                  onClick={() => setAccountOpen(false)}
                >
                  <span>Create Customer Account</span>
                  <span className="menu-arrow">›</span>
                </Link>

              </div>

              <div className="account-divider"></div>

              {/* Producer */}
              <div className="account-option">

                <div className="account-option-heading">
                  <span className="option-icon producer-icon">🏪</span>

                  <div>
                    <h4>Producer</h4>
                    <p>Manage and sell your products</p>
                  </div>
                </div>

                <Link
                  to="/login-producer"
                  onClick={() => setAccountOpen(false)}
                >
                  <span>Producer Login</span>
                  <span className="menu-arrow">›</span>
                </Link>

                <Link
                  to="/signup-producer"
                  onClick={() => setAccountOpen(false)}
                >
                  <span>Register as Producer</span>
                  <span className="menu-arrow">›</span>
                </Link>

              </div>

              {/* Footer */}
              <div className="account-menu-footer">
                <span>Shopping made simple with</span>
                <strong>ShopEase.</strong>
              </div>

            </div>
          )}

        </div>

      </div>

    </nav>
  );
};

export default Navbar;
