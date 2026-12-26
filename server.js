require("dotenv").config();

const express = require("express");

const cors = require("cors");

const connectDB = require("./config/db");

const app = express();

const authRoutes = require("./routes/authRoutes");

const protectedRoutes = require("./routes/protectedRoutes");

const propertyRoutes = require("./routes/propertyRoutes");

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api", protectedRoutes);

// Property routes
app.use("/api/properties", propertyRoutes);

// GET endpoint
app.get("/", (req, res) => {
    res.send("Verified Rentals Finder Backend is running!");
});

// Start server after connecting to MongoDB
const startServer = async () => {
    console.log("MONGO_URI available:", Boolean(process.env.MONGO_URI));

    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
};

startServer();