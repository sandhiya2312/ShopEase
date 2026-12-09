
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const authMiddleware = require("../middleware/authMiddleware");

const {
  addProduct,
  getProducerProducts,
  getAllProducts,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");

// Configure image storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9);

    cb(null, uniqueName + path.extname(file.originalname));
  }
});

// Allow image files only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024
  }
});

// PUBLIC ROUTE - Customer Home Page
router.get("/", getAllProducts);

// PRODUCER ROUTES
router.post("/", authMiddleware, upload.single("productImage"), addProduct);

router.get("/my-products", authMiddleware, getProducerProducts);

router.put("/:id", authMiddleware, upload.single("productImage"), updateProduct);

router.delete("/:id", authMiddleware, deleteProduct);

module.exports = router;
