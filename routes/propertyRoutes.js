const express = require("express");
const router = express.Router();

// Import Mongoose for database interactions
const mongoose = require("mongoose");

// Import the Property model
const Property = require("../models/property");

// Import authentication and authorization middleware
const protect = require("../middleware/authMiddleware");
const authorize = require("../middleware/roleMiddleware");

// Create a new property listing
router.post(
    "/",
    protect,
    authorize("landlord", "agent"),
    async (req, res) => {
        try {
            const {
                title,
                description,
                propertyType,
                state,
                city,
                area,
                annualRent,
                agencyFee,
                legalFee,
                cautionDeposit,
                bedrooms,
                bathrooms,
                images
            } = req.body;

            const property = new Property({
                title,
                description,
                propertyType,
                state,
                city,
                area,
                annualRent,
                agencyFee,
                legalFee,
                cautionDeposit,
                bedrooms,
                bathrooms,
                images,

                // Automatically identify the property owner
                owner: req.user.userId
            });

            const savedProperty = await property.save();

            res.status(201).json({
                message: "Property created successfully!",
                property: savedProperty
            });

        } catch (error) {
            res.status(400).json({
                message: "Unable to create property.",
                error: error.message
            });
        }
    }
);

// Get all published properties
router.get("/", async (req, res) => {
    try {
        const properties = await Property.find({
            status: "Published"
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Properties retrieved successfully!",
            count: properties.length,
            properties
        });

    } catch (error) {
        console.error("Error retrieving properties:", error);

        res.status(500).json({
            message: "Unable to retrieve properties."
        });
    }
});

// Get a single published property by ID
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // Validate the property ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid property ID."
            });
        }

        // Find the property and ensure it is published
        const property = await Property.findOne({
            _id: id,
            status: "Published"
        });

        // Check whether the property exists
        if (!property) {
            return res.status(404).json({
                message: "Property not found."
            });
        }

        res.status(200).json({
            message: "Property retrieved successfully!",
            property
        });

    } catch (error) {
        console.error("Error retrieving property:", error);

        res.status(500).json({
            message: "Unable to retrieve property."
        });
    }
});

// Update an existing property listing
router.patch(
    "/:id",
    protect,
    authorize("landlord", "agent"),
    async (req, res) => {
        try {
            const { id } = req.params;

            // Validate the property ID
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: "Invalid property ID."
                });
            }

            // Find the property belonging to the logged-in user
            const property = await Property.findOne({
                _id: id,
                owner: req.user.userId
            });

            if (!property) {
                return res.status(404).json({
                    message: "Property not found. You are not authorised to update it."
                });
            }

            // Fields the user is allowed to update
            const allowedFields = [
                "title",
                "description",
                "propertyType",
                "state",
                "city",
                "area",
                "annualRent",
                "agencyFee",
                "legalFee",
                "cautionDeposit",
                "bedrooms",
                "bathrooms",
                "images"
            ];

            // Apply the permitted updates
            allowedFields.forEach(field => {
                if (req.body[field] !== undefined) {
                    property[field] = req.body[field];
                }
            });

            // Save the updated property
            const updatedProperty = await property.save();

            res.status(200).json({
                message: "Property updated successfully!",
                property: updatedProperty
            });

        } catch (error) {
            console.error("Property update error:", error);

            if (error.name === "ValidationError") {
                return res.status(400).json({
                    message: "Invalid property details.",
                    errors: Object.values(error.errors).map(
                        err => err.message
                    )
                });
            }

            res.status(500).json({
                message: "Unable to update property."
            });
        }
    }
);

// Publish a property
router.patch(
    "/:id/publish",
    protect,
    authorize("landlord", "agent"),
    async (req, res) => {
        try {
            const { id } = req.params;

            // Validate property ID
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: "Invalid property ID."
                });
            }

            // Find property belonging to the logged-in user
            const property = await Property.findOne({
                _id: id,
                owner: req.user.userId
            });

            if (!property) {
                return res.status(404).json({
                    message: "Property not found. You are not authorised to publish it."
                });
            }

            // Only Draft properties can be published
            if (property.status !== "Draft") {
                return res.status(400).json({
                    message: "Only Draft properties can be published."
                });
            }

            // Update property status
            property.status = "Published";

            await property.save();

            return res.status(200).json({
                message: "Property published successfully.",
                property
            });

        } catch (error) {
            console.error("Publish property error:", error);

            return res.status(500).json({
                message: "Server error while publishing property."
            });
        }
    }
);

// Mark a property as rented
router.patch(
    "/:id/rent",
    protect,
    authorize("landlord", "agent"),
    async (req, res) => {
        try {
            const { id } = req.params;

            // Validate property ID
            if (!mongoose.isValidObjectId(id)) {
                return res.status(400).json({
                    message: "Invalid property ID."
                });
            }

            // Find property belonging to the logged-in user
            const property = await Property.findOne({
                _id: id,
                owner: req.user.userId
            });

            if (!property) {
                return res.status(404).json({
                    message: "Property not found. You are not authorised to update it."
                });
            }

            // Only Published properties can be marked as Rented
            if (property.status !== "Published") {
                return res.status(400).json({
                    message: "Only Published properties can be marked as Rented."
                });
            }

            // Update property status
            property.status = "Rented";

            await property.save();

            return res.status(200).json({
                message: "Property successfully marked as Rented.",
                property
            });

        } catch (error) {
            console.error("Mark property as rented error:", error);

            return res.status(500).json({
                message: "Server error while marking property as rented."
            });
        }
    }
);

module.exports = router;