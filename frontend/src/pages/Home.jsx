
import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../api/api";
import "./Home.css";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch products from MongoDB
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/products");
      setProducts(response.data.products || []);
    } catch (err) {
      console.error("Error fetching products:", err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Search by product name
  const filteredProducts = products.filter((product) =>
    product.productName
      ?.toLowerCase()
      .includes(searchTerm.trim().toLowerCase())
  );

  // Handle product image URL
  const getImageUrl = (image) => {
    if (!image) return "/placeholder.png";

    if (image.startsWith("http")) {
      return image;
    }

    return `http://localhost:5000${image}`;
  };

  const scrollToProducts = () => {
    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <>
      <Navbar />

      <main className="home-container">

        {/* HERO SECTION */}
        <section className="home-hero">
          <div className="hero-content">

            <span className="hero-badge">
              WELCOME TO SHOPEASE
            </span>

            <h1>
              Discover Products.
              <br />
              <span>Shop with Ease.</span>
            </h1>

            <p>
              Explore a collection of products from our trusted producers.
              Find what you love and enjoy a simple shopping experience.
            </p>

            <button
              className="hero-shop-btn"
              onClick={scrollToProducts}
            >
              Explore Products
              <span>→</span>
            </button>

            <div className="hero-highlights">
              <div>
                <strong>{products.length}+</strong>
                <span>Products</span>
              </div>

              <div className="hero-highlight-divider"></div>

              <div>
                <strong>Trusted</strong>
                <span>Producers</span>
              </div>

              <div className="hero-highlight-divider"></div>

              <div>
                <strong>Easy</strong>
                <span>Shopping</span>
              </div>
            </div>

          </div>

          <div className="hero-visual">
            <div className="hero-circle hero-circle-one"></div>
            <div className="hero-circle hero-circle-two"></div>

            <div className="hero-shopping-card">
              <div className="hero-shopping-icon">🛍️</div>
              <span>YOUR SHOPPING DESTINATION</span>
              <h3>Everything you love, in one place.</h3>
              <div className="hero-card-bottom">
                <span>Discover more</span>
                <span>↗</span>
              </div>
            </div>

            <div className="hero-floating-icon hero-floating-one">
              ✨
            </div>

            <div className="hero-floating-icon hero-floating-two">
              ♡
            </div>
          </div>
        </section>

        {/* PRODUCTS SECTION */}
        <section className="products-section" id="products">

          <div className="home-section-heading">
            <div>
              <span className="section-eyebrow">OUR COLLECTION</span>
              <h2>Explore Products</h2>
              <p>
                Discover amazing products uploaded by our producers.
              </p>
            </div>

            <div className="product-total">
              <strong>{products.length}</strong>
              <span>Products available</span>
            </div>
          </div>

          {/* SEARCH BAR */}
          <div className="home-product-controls">
            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search for products by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            {searchTerm && (
              <button
                className="clear-search-btn"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {/* LOADING */}
          {loading && (
            <div className="home-state-message">
              <div className="home-loader"></div>
              <p>Finding amazing products for you...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="home-state-message">
              <div className="state-icon">!</div>
              <h3>Something went wrong</h3>
              <p>{error}</p>

              <button
                className="home-retry-btn"
                onClick={fetchProducts}
              >
                Try Again
              </button>
            </div>
          )}

          {/* PRODUCT CARDS */}
          {!loading && !error && (
            <>
              {filteredProducts.length > 0 ? (
                <div className="products-grid">

                  {filteredProducts.map((product) => (
                    <article
                      className="product-card"
                      key={product._id}
                    >

                      <div className="product-image">
                        <img
                          src={getImageUrl(product.productImage)}
                          alt={product.productName}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/placeholder.png";
                          }}
                        />

                        <span className="product-category">
                          {product.category}
                        </span>
                      </div>

                      <div className="product-info">

                        <h3>{product.productName}</h3>

                        {product.category === "Fashion" &&
                          product.size && (
                            <p className="product-size">
                              Size: {product.size}
                            </p>
                          )}

                        <div className="product-bottom">
                          <div>
                            <span className="price-label">
                              PRICE
                            </span>

                            <strong className="product-price">
                              ₹{Number(product.price).toLocaleString("en-IN")}
                            </strong>
                          </div>

                          <span className="product-arrow">↗</span>
                        </div>

                      </div>
                    </article>
                  ))}

                </div>
              ) : (
                <div className="home-state-message no-products">
                  <div className="state-icon">⌕</div>

                  <h3>No products found</h3>

                  <p>
                    We couldn't find any products matching
                    "{searchTerm}". Try another product name.
                  </p>

                  <button
                    className="home-retry-btn"
                    onClick={() => setSearchTerm("")}
                  >
                    Clear Search
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* WHY SHOP WITH US */}
        <section className="why-shop-section">

          <div className="home-section-heading centered-heading">
            <div>
              <span className="section-eyebrow">
                THE SHOPEASE ADVANTAGE
              </span>

              <h2>Why Shop With Us?</h2>

              <p>
                A better way to discover and shop for the products you love.
              </p>
            </div>
          </div>

          <div className="features">

            <div className="feature-card">
              <div className="feature-icon">🚚</div>
              <h3>Fast Delivery</h3>
              <p>
                Get your favourite products delivered right to your doorstep.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure Shopping</h3>
              <p>
                Enjoy a reliable shopping experience with confidence.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Quality Products</h3>
              <p>
                Discover products shared by our trusted producers.
              </p>
            </div>

          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="home-bottom-cta">
          <div>
            <span>YOUR NEXT FAVOURITE FIND IS HERE</span>
            <h2>Make Every Shopping Moment Easier.</h2>
            <p>Explore the ShopEase collection today.</p>
          </div>

          <button onClick={scrollToProducts}>
            Start Exploring →
          </button>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="home-footer">

        <div className="footer-main">

          <div className="footer-brand">
            <h2>Shop<span>Ease.</span></h2>
            <p>
              Your everyday shopping destination.
              Discover more, shop better, and enjoy every moment.
            </p>
          </div>

          <div className="footer-links">
            <h3>Explore</h3>
            <button onClick={scrollToProducts}>
              Products
            </button>
            <button onClick={() => window.scrollTo({
              top: 0,
              behavior: "smooth"
            })}>
              Home
            </button>
          </div>

          <div className="footer-links">
            <h3>Why ShopEase?</h3>
            <span>Trusted Producers</span>
            <span>Quality Products</span>
            <span>Easy Shopping</span>
          </div>

        </div>

        <div className="footer-bottom">
          <span>© 2026 ShopEase. All Rights Reserved.</span>
          <span>Designed for a better shopping experience.</span>
        </div>

      </footer>
    </>
  );
}
