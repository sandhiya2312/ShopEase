
const express = require("express");
const router = express.Router();

const customerAuthMiddleware = require("../middleware/customerAuthMiddleware");

const {
    registerCustomer,
    loginCustomer,
    getCustomerProfile,
    updateCustomerProfile,
    deleteCustomerAccount,

    addToWishlist,
    getWishlist,
    removeFromWishlist,
    moveWishlistToCart,

    addToCart,
    getCart,
    removeFromCart,
    updateCartQuantity
} = require("../controllers/customerController");


// ==========================================
// CUSTOMER REGISTRATION AND LOGIN
// ==========================================

router.post("/register", registerCustomer);

router.post("/login", loginCustomer);


// ==========================================
// CUSTOMER PROFILE
// ==========================================

router.get("/profile", customerAuthMiddleware, getCustomerProfile);

router.put("/profile", customerAuthMiddleware, updateCustomerProfile);

router.delete("/profile", customerAuthMiddleware, deleteCustomerAccount);


// ==========================================
// CUSTOMER WISHLIST
// ==========================================

// Add product to Wishlist
router.post("/wishlist", customerAuthMiddleware, addToWishlist);

// Get Wishlist products
router.get("/wishlist", customerAuthMiddleware, getWishlist);

// Remove product from Wishlist
router.delete("/wishlist/:productId", customerAuthMiddleware, removeFromWishlist);

// Move Wishlist product to Cart
router.post("/wishlist/move-to-cart/:productId", customerAuthMiddleware, moveWishlistToCart);


// ==========================================
// CUSTOMER CART
// ==========================================

// Add product to Cart
router.post("/cart", customerAuthMiddleware, addToCart);

// Get Cart products
router.get("/cart", customerAuthMiddleware, getCart);

// Remove product from Cart
router.delete("/cart/:productId", customerAuthMiddleware, removeFromCart);

// Update Cart quantity
router.put("/cart/:productId", customerAuthMiddleware, updateCartQuantity);


module.exports = router;
