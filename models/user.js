const mongoose = require("mongoose");

// Define the structure of our User data
const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,

    // Validate email format
    match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address."
    ]
},

        phone: {
            type: String,
            required: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        role: {
            type: String,
            enum: ["landlord", "agent", "admin"],
            default: "landlord"
        }
    },
    {
        timestamps: true
    }
);

// Create the User model
const User = mongoose.model("User", userSchema);

module.exports = User;