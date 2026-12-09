
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const customerRoutes = require("./routes/customerRoutes");
const producerRoutes = require("./routes/producerRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const app = express();
const path = require("path");
// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Customer Routes
app.use("/api/customers", customerRoutes);
// Producer Routes
app.use("/api/producers", producerRoutes);
app.use("/api/products", productRoutes);
// Order Routes
app.use("/api/orders", orderRoutes);
// Test API
app.get("/", (req, res) => {
    res.send("Welcome to ShopEase Backend!");
});

app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "ShopEase API is working successfully!"
    });
});

// Start server after database connection
const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`ShopEase server running on port ${PORT}`);
    });
};

startServer();
