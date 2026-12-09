
const Producer = require("../models/Producer");
const Product = require("../models/Product");
const Order = require("../models/Order");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Producer Registration API
const registerProducer = async (req, res) => {
  try {
    const { proname, promail, proPass, proAdd } = req.body;

    if (!proname || !promail || !proPass || !proAdd) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (proPass.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const email = promail.trim().toLowerCase();

    const existingProducer = await Producer.findOne({ email });

    if (existingProducer) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(proPass, 10);

    const newProducer = await Producer.create({
      name: proname.trim(),
      email,
      location: proAdd.trim(),
      password: hashedPassword
    });

    return res.status(201).json({
      success: true,
      message: "Producer registered successfully!",
      producer: {
        id: newProducer._id,
        name: newProducer.name,
        email: newProducer.email,
        location: newProducer.location,
        role: newProducer.role
      }
    });

  } catch (error) {
    console.error("Producer Registration Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Producer Login API
const loginProducer = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const producer = await Producer.findOne({
      email: email.trim().toLowerCase()
    });

    if (!producer) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      producer.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        producerId: producer._id,
        role: "producer"
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Producer login successful!",
      producerId: producer._id,
      token,
      producer: {
        id: producer._id,
        name: producer.name,
        email: producer.email,
        location: producer.location,
        role: producer.role
      }
    });

  } catch (error) {
    console.error("Producer Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get Logged-in Producer Profile API
const getProducerProfile = async (req, res) => {
  try {
    const producer = await Producer.findById(req.producerId)
      .select("-password");

    if (!producer) {
      return res.status(404).json({
        success: false,
        message: "Producer not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Producer profile fetched successfully",
      producer
    });

  } catch (error) {
    console.error("Get Producer Profile Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch producer profile"
    });
  }
};

// Delete Producer Account, Products and Orders
const deleteProducerAccount = async (req, res) => {
  try {
    const producerId = req.producerId;

    const producer = await Producer.findById(producerId);

    if (!producer) {
      return res.status(404).json({
        success: false,
        message: "Producer account not found"
      });
    }

    // Find all products uploaded by this producer
    const products = await Product.find({ producerId }).select("_id");

    const productIds = products.map((product) => product._id);

    // Delete orders associated with this producer or their products
    await Order.deleteMany({
      $or: [
        { producerId },
        { productId: { $in: productIds } }
      ]
    });

    // Delete this producer's products
    await Product.deleteMany({ producerId });

    // Delete the producer's account
    await Producer.findByIdAndDelete(producerId);

    return res.status(200).json({
      success: true,
      message: "Producer account, products and order history deleted successfully."
    });

  } catch (error) {
    console.error("Delete Producer Account Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete producer account"
    });
  }
};

module.exports = {
  registerProducer,
  loginProducer,
  getProducerProfile,
  deleteProducerAccount
};
