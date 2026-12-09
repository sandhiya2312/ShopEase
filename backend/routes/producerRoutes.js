
const express = require("express");
const router = express.Router();

const {
  registerProducer,
  loginProducer,
  getProducerProfile,
  deleteProducerAccount
} = require("../controllers/producerController");

const authMiddleware = require("../middleware/authMiddleware");

// Producer Registration
router.post("/register", registerProducer);

// Producer Login
router.post("/login", loginProducer);

// Get logged-in Producer Profile
router.get("/profile", authMiddleware, getProducerProfile);

// Delete Producer Account
router.delete("/profile", authMiddleware, deleteProducerAccount);

module.exports = router;
