const express = require("express");
const router = express.Router();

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
module.exports = router;