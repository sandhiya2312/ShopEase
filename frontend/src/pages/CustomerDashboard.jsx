
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "./CustomerDashboard.css";

const emptyAddress = {
  fullName: "",
  phone: "",
  house: "",
  street: "",
  city: "",
  state: "",
  pincode: ""
};

const CustomerDashboard = () => {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("profile");
  const [profile, setProfile] = useState(null);

  const [editProfile, setEditProfile] = useState({
    name: "",
    email: "",
    phone: ""
  });

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState([]);

  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // DELIVERY ADDRESS STATES
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressSubmitting, setAddressSubmitting] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState(emptyAddress);

  // ---------------- FETCH PROFILE ----------------

  const fetchProfile = async () => {
    try {
      const res = await api.get("/api/customers/profile");

      setProfile(res.data.customer);

      setEditProfile({
        name: res.data.customer.name || "",
        email: res.data.customer.email || "",
        phone: res.data.customer.phone || ""
      });
    } catch (error) {
      console.error("Profile Error:", error);

      if (error.response?.status === 401) {
        alert("Session expired. Please login again.");
        handleLogout();
      } else {
        alert(
          error.response?.data?.message ||
          "Unable to load customer profile"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // ---------------- FETCH PRODUCTS ----------------

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);

      const res = await api.get("/api/products");

      setProducts(
        Array.isArray(res.data)
          ? res.data
          : res.data.products || []
      );
    } catch (error) {
      console.error("Products Error:", error);
      alert("Unable to load products.");
    } finally {
      setProductsLoading(false);
    }
  };

  // ---------------- FETCH ORDERS ----------------

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);

      const res = await api.get("/api/orders");

      setOrders(res.data.orders || []);
    } catch (error) {
      console.error("Orders Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to load your orders."
      );
    } finally {
      setOrdersLoading(false);
    }
  };

  // ---------------- FETCH WISHLIST ----------------

  const fetchWishlist = async () => {
    try {
      setWishlistLoading(true);

      const res = await api.get("/api/customers/wishlist");

      setWishlist(res.data.wishlist || []);
    } catch (error) {
      console.error("Wishlist Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to load wishlist."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  // ---------------- FETCH CART ----------------

  const fetchCart = async () => {
    try {
      setCartLoading(true);

      const res = await api.get("/api/customers/cart");

      setCart(res.data.cart || []);
    } catch (error) {
      console.error("Cart Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to load cart."
      );
    } finally {
      setCartLoading(false);
    }
  };

  // ---------------- INITIAL LOAD ----------------

  useEffect(() => {
  fetchProfile();
  fetchProducts();
  fetchWishlist();
  fetchCart();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);

  useEffect(() => {
    if (activeSection === "orders") {
      fetchOrders();
    }

    if (activeSection === "wishlist") {
      fetchWishlist();
    }

    if (activeSection === "cart") {
      fetchCart();
    }
  }, [activeSection]);

  // ---------------- UPDATE PROFILE ----------------

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      const res = await api.put(
        "/api/customers/profile",
        editProfile
      );

      setProfile(res.data.customer);
      setIsEditing(false);

      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Update Profile Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update profile"
      );
    }
  };

  // ---------------- OPEN DELIVERY ADDRESS FORM ----------------

  const openAddressForm = (productId, quantity = 1, fromCart = false) => {
    setPendingOrder({
      productId,
      quantity,
      fromCart
    });

    setDeliveryAddress({
      ...emptyAddress,
      fullName: profile?.name || "",
      phone: profile?.phone || ""
    });

    setShowAddressForm(true);
  };

  // ---------------- PLACE ORDER ----------------

  const handlePlaceOrder = async (productId, quantity = 1) => {
    openAddressForm(productId, quantity, false);
  };

  // ---------------- ORDER FROM CART ----------------

  const handleCartOrder = async (productId, quantity) => {
    openAddressForm(productId, quantity, true);
  };

  // ---------------- SUBMIT DELIVERY ADDRESS ----------------

  const handleSubmitAddress = async (e) => {
    e.preventDefault();

    if (!pendingOrder || addressSubmitting) return;

    try {
      setAddressSubmitting(true);

      const res = await api.post("/api/orders", {
        productId: pendingOrder.productId,
        quantity: pendingOrder.quantity,
        deliveryAddress
      });

      // Order has been created successfully.
      // Remove the product from cart only for Cart Orders.
      if (pendingOrder.fromCart) {
        try {
          await api.delete(
            `/api/customers/cart/${pendingOrder.productId}`
          );
        } catch (cartError) {
          console.error("Cart Removal Error:", cartError);
          alert(
            "Your order was placed, but the cart item could not be removed. Please refresh your cart."
          );
        }

        await fetchCart();
      }

      alert(res.data.message || "Order placed successfully!");

      setShowAddressForm(false);
      setPendingOrder(null);
      setDeliveryAddress(emptyAddress);

      setActiveSection("orders");
      await fetchOrders();

    } catch (error) {
      console.error("Place Order Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to place order. Please try again."
      );
    } finally {
      setAddressSubmitting(false);
    }
  };

  // ---------------- CLOSE ADDRESS FORM ----------------

  const handleCloseAddressForm = () => {
    if (addressSubmitting) return;

    setShowAddressForm(false);
    setPendingOrder(null);
    setDeliveryAddress(emptyAddress);
  };

  // ---------------- ADD TO WISHLIST ----------------

  const handleAddToWishlist = async (productId) => {
    try {
      const res = await api.post("/api/customers/wishlist", {
        productId
      });

      alert(res.data.message || "Product added to wishlist!");

      fetchWishlist();
    } catch (error) {
      console.error("Add Wishlist Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to add product to wishlist."
      );
    }
  };

  // ---------------- REMOVE FROM WISHLIST ----------------

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const res = await api.delete(
        `/api/customers/wishlist/${productId}`
      );

      alert(res.data.message || "Product removed from wishlist.");

      fetchWishlist();
    } catch (error) {
      console.error("Remove Wishlist Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to remove product."
      );
    }
  };

  // ---------------- MOVE WISHLIST TO CART ----------------

  const handleMoveToCart = async (productId) => {
    try {
      const res = await api.post(
        `/api/customers/wishlist/move-to-cart/${productId}`
      );

      alert(res.data.message || "Product moved to cart!");

      fetchWishlist();
      fetchCart();
    } catch (error) {
      console.error("Move To Cart Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to move product to cart."
      );
    }
  };

  // ---------------- ADD TO CART ----------------

  const handleAddToCart = async (productId) => {
    try {
      const res = await api.post("/api/customers/cart", {
        productId,
        quantity: 1
      });

      alert(res.data.message || "Product added to cart!");

      fetchCart();
    } catch (error) {
      console.error("Add To Cart Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to add product to cart."
      );
    }
  };

  // ---------------- REMOVE FROM CART ----------------

  const handleRemoveFromCart = async (productId) => {
    try {
      const res = await api.delete(
        `/api/customers/cart/${productId}`
      );

      alert(res.data.message || "Product removed from cart.");

      fetchCart();
    } catch (error) {
      console.error("Remove Cart Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to remove product from cart."
      );
    }
  };

  // ---------------- UPDATE CART QUANTITY ----------------

  const handleUpdateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    try {
      await api.put(
        `/api/customers/cart/${productId}`,
        { quantity }
      );

      fetchCart();
    } catch (error) {
      console.error("Update Quantity Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to update quantity."
      );
    }
  };

  // ---------------- CANCEL ORDER ----------------

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) return;

    try {
      const res = await api.put(
        `/api/orders/${orderId}/cancel`
      );

      alert(res.data.message || "Order cancelled successfully!");

      fetchOrders();
    } catch (error) {
      console.error("Cancel Order Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to cancel order"
      );
    }
  };

  // ---------------- DELETE ACCOUNT ----------------

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete your account and all your orders?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete("/api/customers/profile");

      alert("Your account has been deleted successfully.");

      handleLogout();
    } catch (error) {
      console.error("Delete Account Error:", error);

      alert(
        error.response?.data?.message ||
        "Unable to delete account"
      );
    }
  };

  // ---------------- LOGOUT ----------------

  const handleLogout = () => {
    localStorage.removeItem("customerId");
    localStorage.removeItem("customerToken");
    localStorage.removeItem("userRole");

    navigate("/");
  };

  // ---------------- PRODUCT IMAGE ----------------

  const getProductImage = (image) => {
    if (!image) return "";

    if (image.startsWith("http")) {
      return image;
    }

    return `${api.defaults.baseURL}${image}`;
  };

  // ---------------- PRODUCT SEARCH ----------------

  const filteredProducts = products.filter((product) =>
    product.productName
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase().trim())
  );

  // ---------------- CART TOTAL ----------------

  const cartTotal = cart.reduce((total, item) => {
    const product = item.product;

    if (!product) return total;

    return (
      total +
      Number(product.price || 0) * Number(item.quantity || 1)
    );
  }, 0);

  // ---------------- LOADING ----------------

  if (loading) {
    return (
      <div className="customer-loading">
        Loading your dashboard...
      </div>
    );
  }

  // ---------------- DASHBOARD ----------------

  return (
    <div className="customer-dashboard">

      {/* SIDEBAR */}

      <aside className="customer-sidebar">

        <div className="customer-sidebar-logo">
          <span>Shop</span>Ease
        </div>

        <div className="customer-welcome">

          <div className="customer-avatar">
            {profile?.name?.charAt(0).toUpperCase() || "C"}
          </div>

          <h3>{profile?.name || "Customer"}</h3>
          <p>Customer Account</p>

        </div>

        <nav className="customer-menu">

          <button
            className={activeSection === "profile" ? "active" : ""}
            onClick={() => setActiveSection("profile")}
          >
            <span>👤</span>
            My Profile
          </button>

          <button
            className={activeSection === "products" ? "active" : ""}
            onClick={() => setActiveSection("products")}
          >
            <span>🛍️</span>
            Shop Products
          </button>

          <button
            className={activeSection === "wishlist" ? "active" : ""}
            onClick={() => setActiveSection("wishlist")}
          >
            <span>❤️</span>
            Wishlist ({wishlist.length})
          </button>

          <button
            className={activeSection === "cart" ? "active" : ""}
            onClick={() => setActiveSection("cart")}
          >
            <span>🛒</span>
            My Cart ({cart.length})
          </button>

          <button
            className={activeSection === "orders" ? "active" : ""}
            onClick={() => setActiveSection("orders")}
          >
            <span>📦</span>
            My Orders
          </button>

        </nav>

        <div className="customer-sidebar-bottom">

          <button
            className="customer-home-btn"
            onClick={() => navigate("/")}
          >
            <span>🏠</span>
            Back to Home
          </button>

          <button
            className="customer-logout-btn"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="customer-main">

        <header className="customer-topbar">

          <div>
            <h2>
              {activeSection === "profile" && "My Profile"}
              {activeSection === "products" && "Shop Products"}
              {activeSection === "wishlist" && "My Wishlist"}
              {activeSection === "cart" && "My Cart"}
              {activeSection === "orders" && "My Orders"}
            </h2>

            <p>Welcome to your ShopEase account</p>
          </div>

          <div className="customer-topbar-user">
            <span>👤</span>
            {profile?.name}
          </div>

        </header>

        <div className="customer-content">

          {/* PROFILE SECTION */}

          {activeSection === "profile" && (
            <section className="customer-profile-section">

              <div className="customer-section-heading">

                <div>
                  <h3>Personal Information</h3>
                  <p>Manage your personal account details.</p>
                </div>

                {!isEditing && (
                  <button
                    className="customer-edit-btn"
                    onClick={() => setIsEditing(true)}
                  >
                    ✎ Edit Profile
                  </button>
                )}

              </div>

              {!isEditing ? (

                <div className="customer-profile-card">

                  <div className="customer-profile-avatar">
                    {profile?.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="customer-profile-details">

                    <div className="customer-detail-item">
                      <label>Full Name</label>
                      <p>{profile?.name}</p>
                    </div>

                    <div className="customer-detail-item">
                      <label>Email Address</label>
                      <p>{profile?.email}</p>
                    </div>

                    <div className="customer-detail-item">
                      <label>Phone / Address</label>
                      <p>{profile?.phone}</p>
                    </div>

                    <div className="customer-detail-item">
                      <label>Account Type</label>
                      <p>Customer</p>
                    </div>

                  </div>

                  <div className="customer-delete-area">

                    <div>
                      <h4>Delete Account</h4>
                      <p>
                        Permanently delete your account and your order history.
                      </p>
                    </div>

                    <button
                      className="customer-delete-btn"
                      onClick={handleDeleteAccount}
                    >
                      Delete Account
                    </button>

                  </div>

                </div>

              ) : (

                <form
                  className="customer-edit-form"
                  onSubmit={handleUpdateProfile}
                >

                  <div className="customer-form-group">
                    <label>Full Name</label>

                    <input
                      type="text"
                      value={editProfile.name}
                      onChange={(e) =>
                        setEditProfile({
                          ...editProfile,
                          name: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Email Address</label>

                    <input
                      type="email"
                      value={editProfile.email}
                      onChange={(e) =>
                        setEditProfile({
                          ...editProfile,
                          email: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="customer-form-group">
                    <label>Phone / Address</label>

                    <input
                      type="text"
                      value={editProfile.phone}
                      onChange={(e) =>
                        setEditProfile({
                          ...editProfile,
                          phone: e.target.value
                        })
                      }
                      required
                    />
                  </div>

                  <div className="customer-form-actions">

                    <button
                      type="submit"
                      className="customer-save-btn"
                    >
                      Save Changes
                    </button>

                    <button
                      type="button"
                      className="customer-cancel-btn"
                      onClick={() => {
                        setIsEditing(false);

                        setEditProfile({
                          name: profile.name,
                          email: profile.email,
                          phone: profile.phone
                        });
                      }}
                    >
                      Cancel
                    </button>

                  </div>

                </form>

              )}

            </section>
          )}

          {/* PRODUCTS SECTION */}

          {activeSection === "products" && (
            <section className="customer-products-section">

              <div className="customer-section-heading">
                <div>
                  <h3>Explore Products</h3>
                  <p>Find products uploaded by our producers.</p>
                </div>
              </div>

              <div className="customer-product-search">

                <span>🔍</span>

                <input
                  type="text"
                  placeholder="Search products by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />

              </div>

              {productsLoading ? (

                <p className="customer-empty-message">
                  Loading products...
                </p>

              ) : filteredProducts.length === 0 ? (

                <p className="customer-empty-message">
                  No products found.
                </p>

              ) : (

                <div className="customer-product-grid">

                  {filteredProducts.map((product) => {

                    const isWishlisted = wishlist.some(
                      (item) =>
                        (typeof item === "string" ? item : item._id) ===
                        product._id
                    );

                    return (
                      <div
                        className="customer-product-card"
                        key={product._id}
                      >

                        <div className="customer-product-image">

                          {product.productImage ? (
                            <img
                              src={getProductImage(product.productImage)}
                              alt={product.productName}
                            />
                          ) : (
                            <div className="customer-no-image">
                              No Image
                            </div>
                          )}

                          <button
                            className={`customer-wishlist-heart ${
                              isWishlisted ? "wishlisted" : ""
                            }`}
                            title={
                              isWishlisted
                                ? "Remove from Wishlist"
                                : "Add to Wishlist"
                            }
                            onClick={() =>
                              isWishlisted
                                ? handleRemoveFromWishlist(product._id)
                                : handleAddToWishlist(product._id)
                            }
                          >
                            {isWishlisted ? "♥" : "♡"}
                          </button>

                        </div>

                        <div className="customer-product-info">

                          <span className="customer-product-category">
                            {product.category}
                          </span>

                          <h4>{product.productName}</h4>

                          {product.size && (
                            <p>Size: {product.size}</p>
                          )}

                          <h3>
                            ₹{Number(product.price).toFixed(2)}
                          </h3>

                          <div className="customer-product-actions">

                            <button
                              className="customer-add-cart-btn"
                              onClick={() =>
                                handleAddToCart(product._id)
                              }
                            >
                              🛒 Add to Cart
                            </button>

                            <button
                              className="customer-order-now-btn"
                              onClick={() =>
                                handlePlaceOrder(product._id)
                              }
                            >
                              Order Now
                            </button>

                          </div>

                        </div>

                      </div>
                    );
                  })}

                </div>

              )}

            </section>
          )}

          {/* WISHLIST SECTION */}

          {activeSection === "wishlist" && (
            <section className="customer-wishlist-section">

              <div className="customer-section-heading">

                <div>
                  <h3>My Wishlist</h3>
                  <p>Your favourite products saved for later.</p>
                </div>

                <button
                  className="customer-refresh-btn"
                  onClick={fetchWishlist}
                >
                  ↻ Refresh
                </button>

              </div>

              {wishlistLoading ? (

                <p className="customer-empty-message">
                  Loading wishlist...
                </p>

              ) : wishlist.length === 0 ? (

                <div className="customer-no-orders">
                  <span>❤️</span>
                  <h3>Your Wishlist is Empty</h3>
                  <p>Save your favourite products here.</p>

                  <button
                    onClick={() => setActiveSection("products")}
                  >
                    Explore Products
                  </button>
                </div>

              ) : (

                <div className="customer-product-grid">

                  {wishlist.map((product) => (

                    <div
                      className="customer-product-card"
                      key={product._id}
                    >

                      <div className="customer-product-image">

                        {product.productImage ? (
                          <img
                            src={getProductImage(product.productImage)}
                            alt={product.productName}
                          />
                        ) : (
                          <div className="customer-no-image">
                            No Image
                          </div>
                        )}

                      </div>

                      <div className="customer-product-info">

                        <span className="customer-product-category">
                          {product.category}
                        </span>

                        <h4>{product.productName}</h4>

                        {product.size && (
                          <p>Size: {product.size}</p>
                        )}

                        <h3>
                          ₹{Number(product.price).toFixed(2)}
                        </h3>

                        <div className="customer-product-actions">

                          <button
                            className="customer-add-cart-btn"
                            onClick={() =>
                              handleMoveToCart(product._id)
                            }
                          >
                            🛒 Add to Cart
                          </button>

                          <button
                            className="customer-remove-btn"
                            onClick={() =>
                              handleRemoveFromWishlist(product._id)
                            }
                          >
                            Remove
                          </button>

                        </div>

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </section>
          )}

          {/* CART SECTION */}

          {activeSection === "cart" && (
            <section className="customer-cart-section">

              <div className="customer-section-heading">

                <div>
                  <h3>My Cart</h3>
                  <p>Review your selected products before ordering.</p>
                </div>

                <button
                  className="customer-refresh-btn"
                  onClick={fetchCart}
                >
                  ↻ Refresh
                </button>

              </div>

              {cartLoading ? (

                <p className="customer-empty-message">
                  Loading cart...
                </p>

              ) : cart.length === 0 ? (

                <div className="customer-no-orders">
                  <span>🛒</span>
                  <h3>Your Cart is Empty</h3>
                  <p>Add products to your cart to purchase them.</p>

                  <button
                    onClick={() => setActiveSection("products")}
                  >
                    Explore Products
                  </button>
                </div>

              ) : (

                <>

                  <div className="customer-cart-list">

                    {cart.map((item) => {

                      const product = item.product;

                      if (!product) return null;

                      return (
                        <div
                          className="customer-cart-card"
                          key={product._id}
                        >

                          <div className="customer-cart-image">

                            {product.productImage ? (
                              <img
                                src={getProductImage(product.productImage)}
                                alt={product.productName}
                              />
                            ) : (
                              <span>🛍️</span>
                            )}

                          </div>

                          <div className="customer-cart-info">

                            <h4>{product.productName}</h4>

                            <p>
                              ₹{Number(product.price).toFixed(2)} per item
                            </p>

                            {product.size && (
                              <p>Size: {product.size}</p>
                            )}

                            <div className="customer-quantity-control">

                              <button
                                onClick={() =>
                                  handleUpdateQuantity(
                                    product._id,
                                    item.quantity - 1
                                  )
                                }
                                disabled={item.quantity <= 1}
                              >
                                −
                              </button>

                              <span>{item.quantity}</span>

                              <button
                                onClick={() =>
                                  handleUpdateQuantity(
                                    product._id,
                                    item.quantity + 1
                                  )
                                }
                              >
                                +
                              </button>

                            </div>

                            <h4>
                              Subtotal: ₹
                              {(
                                Number(product.price) *
                                Number(item.quantity)
                              ).toFixed(2)}
                            </h4>

                          </div>

                          <div className="customer-cart-actions">

                            <button
                              className="customer-cart-order-btn"
                              onClick={() =>
                                handleCartOrder(
                                  product._id,
                                  item.quantity
                                )
                              }
                            >
                              Order
                            </button>

                            <button
                              className="customer-remove-btn"
                              onClick={() =>
                                handleRemoveFromCart(product._id)
                              }
                            >
                              Remove
                            </button>

                          </div>

                        </div>
                      );
                    })}

                  </div>

                  <div className="customer-cart-total">

                    <h3>
                      Total Amount: ₹{cartTotal.toFixed(2)}
                    </h3>

                    <p>
                      {cart.length} product(s) in your cart
                    </p>

                  </div>

                </>

              )}

            </section>
          )}

          {/* ORDERS SECTION */}

          {activeSection === "orders" && (
            <section className="customer-orders-section">

              <div className="customer-section-heading">

                <div>
                  <h3>My Orders</h3>
                  <p>Track and manage your purchases.</p>
                </div>

                <button
                  className="customer-refresh-btn"
                  onClick={fetchOrders}
                >
                  ↻ Refresh
                </button>

              </div>

              {ordersLoading ? (

                <p className="customer-empty-message">
                  Loading your orders...
                </p>

              ) : orders.length === 0 ? (

                <div className="customer-no-orders">
                  <span>📦</span>
                  <h3>No Orders Yet</h3>
                  <p>You haven't placed any orders yet.</p>

                  <button
                    onClick={() => setActiveSection("products")}
                  >
                    Explore Products
                  </button>
                </div>

              ) : (

                <div className="customer-order-list">

                  {orders.map((order) => (

                    <div
                      className="customer-order-card"
                      key={order._id}
                    >

                      <div className="customer-order-image">

                        {order.productImage ? (
                          <img
                            src={getProductImage(order.productImage)}
                            alt={order.productName}
                          />
                        ) : (
                          <span>📦</span>
                        )}

                      </div>

                      <div className="customer-order-info">

                        <h4>{order.productName}</h4>

                        <p>Order ID: {order._id}</p>

                        <p>Quantity: {order.quantity}</p>

                        <p>
                          Order Date:{" "}
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>

                        <h4>
                          ₹{Number(order.totalAmount).toFixed(2)}
                        </h4>

                      </div>

                      <div className="customer-order-actions">

                        <span
                          className={`customer-order-status ${order.status?.toLowerCase()}`}
                        >
                          {order.status}
                        </span>

                        {order.status === "Pending" && (
                          <button
                            className="customer-cancel-order-btn"
                            onClick={() =>
                              handleCancelOrder(order._id)
                            }
                          >
                            Cancel Order
                          </button>
                        )}

                      </div>

                    </div>

                  ))}

                </div>

              )}

            </section>
          )}

        </div>

      </main>

      {/* DELIVERY ADDRESS MODAL */}

      {showAddressForm && (
        <div className="delivery-address-overlay">

          <div className="delivery-address-modal">

            <h2>Delivery Address</h2>

            <p>
              Enter the address where you want your order delivered.
            </p>

            <form onSubmit={handleSubmitAddress}>

              <div className="delivery-form-grid">

                <div className="delivery-form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    value={deliveryAddress.fullName}
                    onChange={(e) =>
                      setDeliveryAddress({
                        ...deliveryAddress,
                        fullName: e.target.value
                      })
                    }
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="delivery-form-group">
                  <label>Mobile Number</label>

                  <input
                    type="tel"
                    value={deliveryAddress.phone}
                    onChange={(e) =>
                      setDeliveryAddress({
                        ...deliveryAddress,
                        phone: e.target.value
                      })
                    }
                    placeholder="10-digit mobile number"
                    pattern="[0-9]{10}"
                    title="Enter a valid 10-digit mobile number"
                    required
                  />
                </div>

                <div className="delivery-form-group">
                  <label>House / Flat Number</label>

                  <input
                    type="text"
                    value={deliveryAddress.house}
                    onChange={(e) =>
                      setDeliveryAddress({
                        ...deliveryAddress,
                        house: e.target.value
                      })
                    }
                    placeholder="House or flat number"
                    required
                  />
                </div>

                <div className="delivery-form-group">
                  <label>Street / Area</label>

                  <input
                    type="text"
                    value={deliveryAddress.street}
                    onChange={(e) =>
                      setDeliveryAddress({
                        ...deliveryAddress,
                        street: e.target.value
                      })
                    }
                    placeholder="Street or area"
                    required
                  />
                </div>

                <div className="delivery-form-group">
                  <label>City</label>

                  <input
                    type="text"
                    value={deliveryAddress.city}
                    onChange={(e) =>
                      setDeliveryAddress({
                        ...deliveryAddress,
                        city: e.target.value
                      })
                    }
                    placeholder="Enter city"
                    required
                  />
                </div>

                <div className="delivery-form-group">
                  <label>State</label>

                  <input
                    type="text"
                    value={deliveryAddress.state}
                    onChange={(e) =>
                      setDeliveryAddress({
                        ...deliveryAddress,
                        state: e.target.value
                      })
                    }
                    placeholder="Enter state"
                    required
                  />
                </div>

                <div className="delivery-form-group">
                  <label>PIN Code</label>

                  <input
                    type="text"
                    value={deliveryAddress.pincode}
                    onChange={(e) =>
                      setDeliveryAddress({
                        ...deliveryAddress,
                        pincode: e.target.value
                      })
                    }
                    placeholder="6-digit PIN code"
                    pattern="[0-9]{6}"
                    title="Enter a valid 6-digit PIN code"
                    required
                  />
                </div>

              </div>

              <div className="delivery-form-actions">

                <button
                  type="submit"
                  className="delivery-submit-btn"
                  disabled={addressSubmitting}
                >
                  {addressSubmitting ? "Placing Order..." : "Confirm Order"}
                </button>

                <button
                  type="button"
                  className="delivery-cancel-btn"
                  onClick={handleCloseAddressForm}
                  disabled={addressSubmitting}
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
};

export default CustomerDashboard;
