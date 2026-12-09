
const Customer = require("../models/Customer");
const Order = require("../models/Order");
const Product = require("../models/Product");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ==========================================
// 1. CUSTOMER REGISTRATION
// ==========================================
const registerCustomer = async (req, res) => {
    try {
        const { cusname, cusmail, cusPass, cusAdd } = req.body;

        if (!cusname || !cusmail || !cusPass || !cusAdd) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (cusPass.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const email = cusmail.trim().toLowerCase();

        const existingCustomer = await Customer.findOne({ email });

        if (existingCustomer) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(cusPass, 10);

        const newCustomer = await Customer.create({
            name: cusname.trim(),
            email,
            phone: cusAdd.trim(),
            password: hashedPassword
        });

        return res.status(201).json({
            success: true,
            message: "Customer registered successfully!",
            customer: {
                id: newCustomer._id,
                name: newCustomer.name,
                email: newCustomer.email,
                phone: newCustomer.phone,
                role: newCustomer.role
            }
        });

    } catch (error) {
        console.error("Customer Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// ==========================================
// 2. CUSTOMER LOGIN
// ==========================================
const loginCustomer = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const customer = await Customer.findOne({
            email: email.trim().toLowerCase()
        });

        if (!customer) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            customer.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                customerId: customer._id,
                role: "customer"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Customer login successful!",
            customerId: customer._id,
            token,
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                phone: customer.phone,
                role: customer.role
            }
        });

    } catch (error) {
        console.error("Customer Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


// ==========================================
// 3. GET CUSTOMER PROFILE
// ==========================================
const getCustomerProfile = async (req, res) => {
    try {
        const customer = await Customer.findById(
            req.customerId
        ).select("-password");

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            customer
        });

    } catch (error) {
        console.error("Get Customer Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch customer profile"
        });
    }
};


// ==========================================
// 4. UPDATE CUSTOMER PROFILE
// ==========================================
const updateCustomerProfile = async (req, res) => {
    try {
        const { name, email, phone } = req.body;

        if (!name?.trim() || !email?.trim() || !phone?.trim()) {
            return res.status(400).json({
                success: false,
                message: "All profile fields are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingCustomer = await Customer.findOne({
            email: normalizedEmail,
            _id: { $ne: req.customerId }
        });

        if (existingCustomer) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const customer = await Customer.findByIdAndUpdate(
            req.customerId,
            {
                name: name.trim(),
                email: normalizedEmail,
                phone: phone.trim()
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully!",
            customer
        });

    } catch (error) {
        console.error("Update Customer Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile"
        });
    }
};


// ==========================================
// 5. DELETE CUSTOMER ACCOUNT
// ==========================================
const deleteCustomerAccount = async (req, res) => {
    try {
        const customer = await Customer.findById(req.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        await Order.deleteMany({
            customerId: req.customerId
        });

        await Customer.findByIdAndDelete(req.customerId);

        return res.status(200).json({
            success: true,
            message: "Customer account deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Customer Account Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete customer account"
        });
    }
};


// ==========================================
// 6. ADD PRODUCT TO WISHLIST
// ==========================================
const addToWishlist = async (req, res) => {
    try {
        const { productId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const customer = await Customer.findById(req.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const alreadyExists = customer.wishlist.some(
            id => id.toString() === productId
        );

        if (alreadyExists) {
            return res.status(200).json({
                success: true,
                message: "Product is already in your wishlist"
            });
        }

        customer.wishlist.push(productId);
        await customer.save();

        return res.status(200).json({
            success: true,
            message: "Product added to wishlist successfully!"
        });

    } catch (error) {
        console.error("Add Wishlist Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add product to wishlist"
        });
    }
};


// ==========================================
// 7. GET WISHLIST PRODUCTS
// ==========================================
const getWishlist = async (req, res) => {
    try {
        const customer = await Customer.findById(req.customerId)
            .populate("wishlist");

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        return res.status(200).json({
            success: true,
            wishlist: customer.wishlist.filter(Boolean)
        });

    } catch (error) {
        console.error("Get Wishlist Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch wishlist"
        });
    }
};


// ==========================================
// 8. REMOVE PRODUCT FROM WISHLIST
// ==========================================
const removeFromWishlist = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const customer = await Customer.findById(req.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        customer.wishlist = customer.wishlist.filter(
            id => id.toString() !== productId
        );

        await customer.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from wishlist"
        });

    } catch (error) {
        console.error("Remove Wishlist Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove product from wishlist"
        });
    }
};


// ==========================================
// 9. ADD PRODUCT TO CART
// ==========================================
const addToCart = async (req, res) => {
    try {
        const { productId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const customer = await Customer.findById(req.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const existingItem = customer.cart.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            customer.cart.push({
                product: productId,
                quantity: 1
            });
        }

        await customer.save();

        return res.status(200).json({
            success: true,
            message: "Product added to cart successfully!"
        });

    } catch (error) {
        console.error("Add Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add product to cart"
        });
    }
};


// ==========================================
// 10. GET CART PRODUCTS
// ==========================================
const getCart = async (req, res) => {
    try {
        const customer = await Customer.findById(req.customerId)
            .populate("cart.product");

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const cart = customer.cart
            .filter(item => item.product)
            .map(item => ({
                product: item.product,
                quantity: item.quantity
            }));

        return res.status(200).json({
            success: true,
            cart
        });

    } catch (error) {
        console.error("Get Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch cart"
        });
    }
};


// ==========================================
// 11. REMOVE PRODUCT FROM CART
// ==========================================
const removeFromCart = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const customer = await Customer.findById(req.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        customer.cart = customer.cart.filter(
            item => item.product.toString() !== productId
        );

        await customer.save();

        return res.status(200).json({
            success: true,
            message: "Product removed from cart"
        });

    } catch (error) {
        console.error("Remove Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to remove product from cart"
        });
    }
};


// ==========================================
// 12. UPDATE CART QUANTITY
// ==========================================
const updateCartQuantity = async (req, res) => {
    try {
        const { productId } = req.params;
        const { quantity } = req.body;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const parsedQuantity = Number(quantity);

        if (
            !Number.isInteger(parsedQuantity) ||
            parsedQuantity < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1"
            });
        }

        const customer = await Customer.findById(req.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const cartItem = customer.cart.find(
            item => item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: "Product not found in cart"
            });
        }

        cartItem.quantity = parsedQuantity;

        await customer.save();

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully!"
        });

    } catch (error) {
        console.error("Update Cart Quantity Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update cart quantity"
        });
    }
};


// ==========================================
// 13. MOVE WISHLIST PRODUCT TO CART
// ==========================================
const moveWishlistToCart = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        const customer = await Customer.findById(req.customerId);

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found"
            });
        }

        const wishlistExists = customer.wishlist.some(
            id => id.toString() === productId
        );

        if (!wishlistExists) {
            return res.status(404).json({
                success: false,
                message: "Product not found in wishlist"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            customer.wishlist = customer.wishlist.filter(
                id => id.toString() !== productId
            );

            await customer.save();

            return res.status(404).json({
                success: false,
                message: "Product no longer exists"
            });
        }

        const existingItem = customer.cart.find(
            item => item.product.toString() === productId
        );

        // Add to cart only if it is not already there
        if (!existingItem) {
            customer.cart.push({
                product: productId,
                quantity: 1
            });
        }

        // Remove from wishlist
        customer.wishlist = customer.wishlist.filter(
            id => id.toString() !== productId
        );

        await customer.save();

        return res.status(200).json({
            success: true,
            message: "Product moved from wishlist to cart!"
        });

    } catch (error) {
        console.error("Move Wishlist to Cart Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to move product to cart"
        });
    }
};


// ==========================================
// EXPORT ALL CONTROLLER FUNCTIONS
// ==========================================
module.exports = {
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
};
