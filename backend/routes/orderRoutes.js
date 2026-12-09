
const express = require("express");
const router = express.Router();

const customerAuthMiddleware = require("../middleware/customerAuthMiddleware");
const producerAuthMiddleware = require("../middleware/authMiddleware");

const {
  placeOrder,
  getCustomerOrders,
  getProducerOrders,
  cancelOrder
} = require("../controllers/orderController");

router.post("/", customerAuthMiddleware, placeOrder);

router.get("/", customerAuthMiddleware, getCustomerOrders);

router.get("/producer", producerAuthMiddleware, getProducerOrders);

router.put("/:orderId/cancel", customerAuthMiddleware, cancelOrder);

module.exports = router;
