
const Order = require("../models/Order");
const Product = require("../models/Product");

// Place a new order
const placeOrder = async (req, res) => {
  try {
    const { productId, quantity, deliveryAddress } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required"
      });
    }

    // Validate delivery address
    const requiredFields = [
      "fullName",
      "phone",
      "house",
      "street",
      "city",
      "state",
      "pincode"
    ];

    if (
      !deliveryAddress ||
      requiredFields.some(
        (field) =>
          !deliveryAddress[field] ||
          !String(deliveryAddress[field]).trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a complete delivery address"
      });
    }

    const orderQuantity = Number(quantity) || 1;

    if (!Number.isInteger(orderQuantity) || orderQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity"
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    const totalAmount = product.price * orderQuantity;

    const newOrder = await Order.create({
      customerId: req.customerId,
      productId: product._id,
      producerId: product.producerId,
      productName: product.productName,
      productImage: product.productImage,
      quantity: orderQuantity,
      price: product.price,
      totalAmount,
      deliveryAddress: {
        fullName: deliveryAddress.fullName.trim(),
        phone: deliveryAddress.phone.trim(),
        house: deliveryAddress.house.trim(),
        street: deliveryAddress.street.trim(),
        city: deliveryAddress.city.trim(),
        state: deliveryAddress.state.trim(),
        pincode: deliveryAddress.pincode.trim()
      }
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully!",
      order: newOrder
    });

  } catch (error) {
    console.error("Place Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to place order"
    });
  }
};


// Get orders of logged-in customer
const getCustomerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      customerId: req.customerId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders
    });

  } catch (error) {
    console.error("Get Customer Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders"
    });
  }
};


// Get orders received by logged-in producer
const getProducerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      producerId: req.producerId
    })
      .populate("customerId", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Producer orders fetched successfully",
      orders
    });

  } catch (error) {
    console.error("Get Producer Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch producer orders"
    });
  }
};


// Cancel an order
const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      _id: orderId,
      customerId: req.customerId
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending orders can be cancelled"
      });
    }

    order.status = "Cancelled";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully!",
      order
    });

  } catch (error) {
    console.error("Cancel Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel order"
    });
  }
};


module.exports = {
  placeOrder,
  getCustomerOrders,
  getProducerOrders,
  cancelOrder
};
