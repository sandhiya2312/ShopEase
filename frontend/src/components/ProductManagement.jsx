
import React, { useState, useEffect } from "react";
import api from "../api/api";
import "./ProductManagement.css";

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);

  const initialFormData = {
    productName: "",
    description: "",
    category: "",
    price: "",
    size: "",
    productImage: null
  };

  const [formData, setFormData] = useState(initialFormData);

  // Fetch products
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/products/my-products");
      setProducts(response.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: files ? files[0] : value,
      ...(name === "category" && value !== "Fashion"
        ? { size: "" }
        : {})
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(initialFormData);
    setEditingProductId(null);
    setShowForm(false);
    setError("");
  };

  // Add or Update product
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const data = new FormData();

      data.append("productName", formData.productName);
      data.append("description", formData.description);
      data.append("category", formData.category);
      data.append("price", formData.price);

      if (formData.category === "Fashion") {
        data.append("size", formData.size);
      }

      if (formData.productImage) {
        data.append("productImage", formData.productImage);
      }

      if (editingProductId) {
        await api.put(`/api/products/${editingProductId}`, data);
        alert("Product updated successfully!");
      } else {
        if (!formData.productImage) {
          setError("Please select a product image.");
          return;
        }

        await api.post("/api/products", data);
        alert("Product added successfully!");
      }

      resetForm();
      await fetchProducts();

    } catch (err) {
      setError(err.response?.data?.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  // Edit product
  const handleEdit = (product) => {
    setEditingProductId(product._id);

    setFormData({
      productName: product.productName,
      description: product.description,
      category: product.category,
      price: product.price,
      size: product.size || "",
      productImage: null
    });

    setShowForm(true);
    setError("");
  };

  // Delete product
  const handleDelete = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      setError("");

      await api.delete(`/api/products/${productId}`);
      alert("Product deleted successfully!");

      await fetchProducts();

    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete product.");
    }
  };

  return (
    <div className="product-management">

      <div className="product-header">
        <div>
          <h2>My Products</h2>
          <p>Manage your products in ShopEase</p>
        </div>

        <button
          className="add-product-btn"
          onClick={() => {
            if (showForm) {
              resetForm();
            } else {
              setEditingProductId(null);
              setFormData(initialFormData);
              setError("");
              setShowForm(true);
            }
          }}
        >
          {showForm ? "Close Form" : "+ Add Product"}
        </button>
      </div>

      {error && <p className="product-error">{error}</p>}

      {/* Add / Edit Form */}
      {showForm && (
        <form className="add-product-form" onSubmit={handleSubmit}>

          <h3>
            {editingProductId
              ? "Update Product Details"
              : "Add New Product"}
          </h3>

          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter product description"
              required
            />
          </div>

          <div className="form-row">

            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                <option value="Electronics">Electronics</option>
                <option value="Fashion">Fashion</option>
                <option value="Home & Kitchen">Home & Kitchen</option>
                <option value="Beauty">Beauty</option>
                <option value="Grocery">Grocery</option>
                <option value="Others">Others</option>
              </select>
            </div>

            <div className="form-group">
              <label>Price (₹)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                placeholder="Enter price"
                required
              />
            </div>

          </div>

          {/* Fashion Size Dropdown */}
          {formData.category === "Fashion" && (
            <div className="form-group">
              <label>Product Size</label>

              <select
                name="size"
                value={formData.size}
                onChange={handleChange}
                required
              >
                <option value="">Select size</option>
                <option value="XS">XS</option>
                <option value="S">S</option>
                <option value="M">M</option>
                <option value="L">L</option>
                <option value="XL">XL</option>
                <option value="XXL">XXL</option>
              </select>
            </div>
          )}

          <div className="form-group">
            <label>Product Image</label>

            <input
              type="file"
              name="productImage"
              accept="image/*"
              onChange={handleChange}
              required={!editingProductId}
            />

            {editingProductId && (
              <small>
                Leave empty to keep the existing image.
              </small>
            )}
          </div>

          <button
            type="submit"
            className="save-product-btn"
            disabled={saving}
          >
            {saving
              ? "Please wait..."
              : editingProductId
              ? "Update Product"
              : "Save Product"}
          </button>

        </form>
      )}

      {/* Product List */}
      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <div className="empty-products">
          <h3>No Products Added Yet</h3>
          <p>Start adding products to your ShopEase store.</p>
        </div>
      ) : (
        <div className="products-grid">

          {products.map((product) => (
            <div className="product-card" key={product._id}>

              <img
                src={`http://localhost:5000${product.productImage}`}
                alt={product.productName}
              />

              <div className="product-card-content">
                <h3>{product.productName}</h3>
                <p>{product.description}</p>
                <h4>₹{product.price}</h4>

                {product.category === "Fashion" && product.size && (
                  <span>Size: {product.size}</span>
                )}

                <div className="product-actions">
                  <button
                    className="edit-product-btn"
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-product-btn"
                    onClick={() => handleDelete(product._id)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            </div>
          ))}

        </div>
      )}

    </div>
  );
};

export default ProductManagement;
