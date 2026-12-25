const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken")
const User = require("../models/user");
console.log("USER MODEL LOADED FROM:", require.resolve("../models/user"));
console.log("EMAIL VALIDATION RULE:", User.schema.path("email").options.match);
const router = express.Router();

// Registration route
router.post("/register", async (req, res) => {
    try {
        // Receive registration information
const { fullName, email, phone, password } = req.body;

console.log("Registration email received:", email);

        // Check that all required fields are provided
        if (!fullName || !email || !phone || !password) {
            return res.status(400).json({
                message: "Please provide all required fields."
            });
        }

        // Check password length
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long."
            });
        }

        // Check whether the email already exists
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create a new user
        const newUser = new User({
            fullName,
            email,
            phone,
            password: hashedPassword
        });

        // Validate the new user before saving
const validationError = newUser.validateSync();

if (validationError) {
    return res.status(400).json({
        message: "Invalid registration details.",
        errors: Object.values(validationError.errors).map(
            err => err.message
        )
    });
}
        // Save the user in MongoDB
        await newUser.save();

        // Send successful response
        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role
            }
        });

    } catch (error) {
    console.error("Registration error:", error);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            message: "Invalid registration details.",
            errors: Object.values(error.errors).map(
                err => err.message
            )
        });
    }

    res.status(500).json({
        message: "Something went wrong during registration."
    });
}
});
// Login route
router.post("/login", async (req, res) => {
    try {
        // Receive login information
        const { email, password } = req.body;

        // Check that both fields are provided
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide your email and password."
            });
        }

        // Find the user and include the stored password hash
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        // Check whether the user exists
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Compare the entered password with the stored hash
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        // Generate an authentication token
        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        // Send successful login response
        res.status(200).json({
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Something went wrong during login."
        });
    }
});
module.exports = router;