const mongoose = require("mongoose");

const producerSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            default: "producer"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Producer", producerSchema);