const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        propertyType: {
            type: String,
            required: true,
            enum: ["Apartment", "Duplex", "Self Contain", "Bungalow", "Flat", "House"]
        },

        state: {
            type: String,
            required: true
        },

        city: {
            type: String,
            required: true
        },

        area: {
            type: String,
            required: true
        },

        annualRent: {
            type: Number,
            required: true,
            min: 0
        },

        agencyFee: {
            type: Number,
            default: 0,
            min: 0
        },

        legalFee: {
            type: Number,
            default: 0,
            min: 0
        },

        cautionDeposit: {
            type: Number,
            default: 0,
            min: 0
        },

        bedrooms: {
            type: Number,
            required: true,
            min: 0
        },

        bathrooms: {
            type: Number,
            required: true,
            min: 0
        },

        images: {
            type: [String],
            validate: {
                validator: function (images) {
                    return images.length >= 1 && images.length <= 5;
                },
                message: "A property must have between 1 and 5 photographs."
            }
        },

        status: {
            type: String,
            enum: ["Draft", "Published", "Rented", "Unpublished"],
            default: "Draft"
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

propertySchema.virtual("totalMoveInCost").get(function () {
    return (
        this.annualRent +
        this.agencyFee +
        this.legalFee +
        this.cautionDeposit
    );
});

propertySchema.set("toJSON", { virtuals: true });
propertySchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Property", propertySchema);