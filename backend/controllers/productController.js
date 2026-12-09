
const Product = require("../models/Product");

// 1. Add a new product
const addProduct = async (req, res) => {
  try {
    const {
      productName,
      description,
      price,
      category,
      size
    } = req.body;

    if (!productName || !description || !category || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all product details"
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid price"
      });
    }

    if (category === "Fashion" && !size) {
      return res.status(400).json({
        success: false,
        message: "Please select a product size"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a product image"
      });
    }

    const product = new Product({
      producerId: req.producerId,
      productName,
      description,
      price: Number(price),
      category,
      size: category === "Fashion" ? size : "",
      productImage: `/uploads/${req.file.filename}`
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: "Product added successfully",
      product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add product",
      error: error.message
    });
  }
};


// 2. Get products belonging to logged-in producer
const getProducerProducts = async (req, res) => {
  try {
    const products = await Product.find({
      producerId: req.producerId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch producer products",
      error: error.message
    });
  }
};


// 3. Get all products for Customer Home Page
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch all products",
      error: error.message
    });
  }
};


// 4. Update a product
const updateProduct = async (req, res) => {
  try {
    const {
      productName,
      description,
      price,
      category,
      size
    } = req.body;

    const updates = {};

    if (productName !== undefined) updates.productName = productName;
    if (description !== undefined) updates.description = description;
    if (category !== undefined) updates.category = category;

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
        return res.status(400).json({
          success: false,
          message: "Enter a valid price"
        });
      }

      updates.price = Number(price);
    }

    if (category === "Fashion") {
      if (!size) {
        return res.status(400).json({
          success: false,
          message: "Please select a product size"
        });
      }

      updates.size = size;
    } else if (category !== undefined) {
      updates.size = "";
    }

    if (req.file) {
      updates.productImage = `/uploads/${req.file.filename}`;
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: req.params.id,
        producerId: req.producerId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update product",
      error: error.message
    });
  }
};


// 5. Delete a product
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      producerId: req.producerId
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
      error: error.message
    });
  }
};


module.exports = {
  addProduct,
  getProducerProducts,
  getAllProducts,
  updateProduct,
  deleteProduct
};
