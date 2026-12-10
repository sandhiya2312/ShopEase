
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import ProductManagement from "../components/ProductManagement";
import "./ProducerDashboard.css";

const ProducerDashboard = () => {
  const [activeSection, setActiveSection] = useState("profile");
  const [producer, setProducer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  // Producer orders states
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  const navigate = useNavigate();

  // Fetch Producer Profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/api/producers/profile");
        setProducer(response.data.producer);
      } catch (error) {
        console.error("Profile Error:", error);
        setProfileError(
          error.response?.data?.message ||
          "Unable to load producer profile."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Fetch orders received by producer
  const fetchProducerOrders = useCallback(async () => {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await api.get("/api/orders/producer");
      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Producer Orders Error:", error);
      setOrdersError(
        error.response?.data?.message ||
        "Unable to load orders. Please try again."
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  // Fetch orders when My Orders section is opened
  useEffect(() => {
    if (activeSection === "orders") {
      fetchProducerOrders();
    }
  }, [activeSection, fetchProducerOrders]);

  // Logout Producer
  const handleLogout = () => {
    localStorage.removeItem("producerId");
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    navigate("/");
  };

  // Delete Producer Account
  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete your producer account? All your uploaded products and associated order history will also be permanently deleted. This action cannot be undone."
    );

    if (!confirmDelete) return;

    try {
      const response = await api.delete("/api/producers/profile");

      localStorage.removeItem("producerId");
      localStorage.removeItem("token");
      localStorage.removeItem("userRole");

      alert(
        response.data.message ||
        "Producer account deleted successfully!"
      );

      navigate("/");
    } catch (error) {
      console.error("Delete Account Error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to delete producer account."
      );
    }
  };

  // Format order date
  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Product image URL
  const getImageUrl = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `http://localhost:5000/${image.replace(/^\/+/, "")}`;
  };

  // Sidebar Navigation
  const navigationItems = [
    { id: "profile", icon: "◉", label: "My Profile" },
    { id: "products", icon: "▦", label: "My Products" },
    { id: "orders", icon: "▤", label: "My Orders" }
  ];

  // Page Titles
  const pageTitles = {
    profile: {
      title: "My Profile",
      subtitle: "Manage your producer account and personal information."
    },
    products: {
      title: "My Products",
      subtitle: "Add, manage and keep track of your product listings."
    },
    orders: {
      title: "My Orders",
      subtitle: "View and manage orders received from customers."
    }
  };

  const initial =
    producer?.name?.trim()?.charAt(0)?.toUpperCase() || "P";

  return (
    <div className="producer-dashboard">

      {/* SIDEBAR */}
      <aside className="producer-sidebar">

        <div className="producer-brand">
          <div className="brand-mark">S</div>
          <div>
            <h2>ShopEase</h2>
            <span>SELLER CENTRE</span>
          </div>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="producer-nav">
          {navigationItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`producer-nav-item ${
                activeSection === item.id ? "active" : ""
              }`}
              onClick={() => setActiveSection(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>

              {activeSection === item.id && (
                <span className="nav-active-indicator" />
              )}
            </button>
          ))}
        </nav>

        {/* SIDEBAR BOTTOM */}
        <div className="sidebar-bottom">

          <div className="sidebar-help">
            <span className="help-icon">?</span>
            <div>
              <strong>Need assistance?</strong>
              <p>Manage your store with ease.</p>
            </div>
          </div>

          <button
            type="button"
            className="producer-logout"
            onClick={handleLogout}
          >
            <span className="logout-icon">↪</span>
            <span>Log Out</span>
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="producer-main">

        {/* TOP HEADER */}
        <header className="producer-topbar">

          <div className="topbar-breadcrumb">
            <span>ShopEase</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{pageTitles[activeSection].title}</strong>
          </div>

          <div className="topbar-account">

            <div className="topbar-account-text">
              <strong>{producer?.name || "Producer"}</strong>
              <span>Producer Account</span>
            </div>

            <div className="topbar-avatar">
              {initial}
            </div>

          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="producer-page-content">

          {activeSection !== "products" && (
            <div className="producer-page-heading">
              <div>
                <span className="page-eyebrow">
                  SELLER WORKSPACE
                </span>

                <h1>{pageTitles[activeSection].title}</h1>
                <p>{pageTitles[activeSection].subtitle}</p>
              </div>
            </div>
          )}

          {/* PROFILE SECTION */}
          {activeSection === "profile" && (
            <section className="profile-section">

              {loading ? (
                <div className="profile-message">
                  Loading your profile...
                </div>
              ) : profileError ? (
                <div className="profile-message profile-error">
                  {profileError}
                </div>
              ) : producer ? (
                <>

                  <div className="profile-overview">

                    <div className="profile-avatar-large">
                      {initial}
                    </div>

                    <div className="profile-overview-info">

                      <span className="profile-status">
                        <span className="status-dot" />
                        PRODUCER ACCOUNT
                      </span>

                      <h2>{producer.name || "Producer"}</h2>

                      <p>
                        {producer.email || "Email not available"}
                      </p>

                    </div>

                    <div className="profile-account-badge">
                      Verified account details
                    </div>

                  </div>

                  <div className="profile-details-panel">

                    <div className="profile-panel-heading">
                      <div>
                        <h3>Personal Information</h3>
                        <p>
                          Your registered producer account details.
                        </p>
                      </div>
                    </div>

                    <div className="profile-details-grid">

                      <div className="profile-detail-item">
                        <span className="detail-label">FULL NAME</span>
                        <strong>{producer.name || "Not available"}</strong>
                      </div>

                      <div className="profile-detail-item">
                        <span className="detail-label">EMAIL ADDRESS</span>
                        <strong>{producer.email || "Not available"}</strong>
                      </div>

                      <div className="profile-detail-item">
                        <span className="detail-label">
                          LOCATION / ADDRESS
                        </span>
                        <strong>
                          {producer.location || "Not available"}
                        </strong>
                      </div>

                      <div className="profile-detail-item">
                        <span className="detail-label">ACCOUNT TYPE</span>
                        <strong>Producer</strong>
                      </div>

                    </div>
                  </div>

                  {/* DELETE ACCOUNT */}
                  <div className="profile-delete-section">

                    <div className="delete-account-info">
                      <h3>Delete Account</h3>
                      <p>
                        Permanently delete your producer account,
                        all uploaded products and associated order
                        history. This action cannot be undone.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="delete-account-btn"
                      onClick={handleDeleteAccount}
                    >
                      Delete My Account
                    </button>

                  </div>

                </>
              ) : (
                <div className="profile-message">
                  Producer details could not be found.
                </div>
              )}

            </section>
          )}

          {/* PRODUCTS SECTION */}
          {activeSection === "products" && (
            <section className="producer-products-section">
              <ProductManagement />
            </section>
          )}

          {/* ORDERS SECTION */}
          {activeSection === "orders" && (
            <section className="orders-section">

              <div className="producer-orders-header">
                <div>
                  <h2>Customer Orders</h2>
                  <p>
                    Orders placed for your uploaded products.
                  </p>
                </div>

                <button
                  type="button"
                  className="refresh-orders-btn"
                  onClick={fetchProducerOrders}
                  disabled={ordersLoading}
                >
                  {ordersLoading ? "Refreshing..." : "↻ Refresh"}
                </button>
              </div>

              {ordersLoading ? (
                <div className="orders-message">
                  Loading customer orders...
                </div>
              ) : ordersError ? (
                <div className="orders-message orders-error">
                  <p>{ordersError}</p>
                  <button
                    type="button"
                    className="refresh-orders-btn"
                    onClick={fetchProducerOrders}
                  >
                    Try Again
                  </button>
                </div>
              ) : orders.length === 0 ? (
                <div className="orders-empty-state">
                  <div className="orders-empty-icon">▤</div>
                  <h2>No orders to display</h2>
                  <p>
                    Customer orders will appear here when someone
                    purchases your products.
                  </p>
                </div>
              ) : (
                <div className="producer-orders-list">

                  <div className="orders-count">
                    Total Orders: <strong>{orders.length}</strong>
                  </div>

                  {orders.map((order) => {
                    const customer = order.customerId || {};
                    const address = order.deliveryAddress || null;

                    return (
                      <article
                        className="producer-order-card"
                        key={order._id}
                      >

                        <div className="producer-order-top">

                          <div>
                            <span className="order-id-label">
                              ORDER ID
                            </span>
                            <strong>
                              #{order._id?.slice(-8).toUpperCase()}
                            </strong>
                          </div>

                          <span
                            className={`order-status status-${(
                              order.status || "Pending"
                            ).toLowerCase()}`}
                          >
                            {order.status || "Pending"}
                          </span>

                        </div>

                        {/* PRODUCT DETAILS */}
                        <div className="producer-order-body">

                          <div className="producer-order-product">

                            {order.productImage ? (
                              <img
                                src={getImageUrl(order.productImage)}
                                alt={order.productName}
                                className="producer-order-image"
                              />
                            ) : (
                              <div className="producer-order-image-placeholder">
                                No Image
                              </div>
                            )}

                            <div className="producer-order-product-info">
                              <h3>{order.productName}</h3>
                              <p>
                                Quantity: {order.quantity}
                              </p>
                              <p>
                                Price: ₹{Number(order.price).toFixed(2)}
                              </p>
                            </div>

                          </div>

                          <div className="producer-order-total">
                            <span>TOTAL AMOUNT</span>
                            <strong>
                              ₹{Number(order.totalAmount).toFixed(2)}
                            </strong>
                          </div>

                        </div>

                        {/* CUSTOMER DETAILS */}
                        <div className="producer-order-details">

                          <div>
                            <span>CUSTOMER NAME</span>
                            <strong>
                              {customer.name || "Customer details unavailable"}
                            </strong>
                          </div>

                          <div>
                            <span>CUSTOMER EMAIL</span>
                            <strong>
                              {customer.email || "Not available"}
                            </strong>
                          </div>

                          <div>
                            <span>ORDER DATE</span>
                            <strong>{formatDate(order.createdAt)}</strong>
                          </div>

                        </div>

                        {/* DELIVERY ADDRESS */}
                        <div className="producer-delivery-section">

                          <div className="producer-delivery-heading">
                            <span className="delivery-location-icon">⌖</span>
                            <div>
                              <h3>Delivery Address</h3>
                              <p>Customer's shipping information</p>
                            </div>
                          </div>

                          {address ? (
                            <div className="producer-delivery-grid">

                              <div>
                                <span>RECEIVER NAME</span>
                                <strong>
                                  {address.fullName || "Not available"}
                                </strong>
                              </div>

                              <div>
                                <span>CONTACT NUMBER</span>
                                <strong>
                                  {address.phone || "Not available"}
                                </strong>
                              </div>

                              <div className="delivery-full-address">
                                <span>FULL ADDRESS</span>
                                <strong>
                                  {[
                                    address.house,
                                    address.street,
                                    address.city,
                                    address.state,
                                    address.pincode
                                  ]
                                    .filter(Boolean)
                                    .join(", ") || "Address not available"}
                                </strong>
                              </div>

                            </div>
                          ) : (
                            <p className="delivery-address-unavailable">
                              No delivery address is available for this
                              order. This may be an order placed before
                              delivery address collection was added.
                            </p>
                          )}

                        </div>

                      </article>
                    );
                  })}

                </div>
              )}

            </section>
          )}

        </div>
      </main>
    </div>
  );
};

export default ProducerDashboard;
