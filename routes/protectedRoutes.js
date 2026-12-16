const express = require("express");
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

const router = express.Router();

// Protected dashboard route
router.get("/dashboard", protect, (req, res) => {
    res.status(200).json({
        message: "Welcome to your dashboard!",
        user: req.user
    });
});

// Admin-only dashboard route
router.get("/admin/dashboard", protect, authorize("admin"), (req, res) => {
    res.status(200).json({
        message: "Welcome to the Admin Dashboard!",
        user: req.user
    });
});
module.exports = router;