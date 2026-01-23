import mongoose from "mongoose";

const visitorSchema = new mongoose.Schema(
    {
        path: {
            type: String,
            required: true
        },
        ip: {
            type: String,
            default: ""
        },
        userAgent: {
            type: String,
            default: ""
        },
        referrer: {
            type: String,
            default: ""
        },
        language: {
            type: String,
            default: ""
        },
        isLocal: {
            type: Boolean,
            default: false
        },
        location: {
            country: String,
            region: String,
            city: String,
            postal: String,
            latitude: Number,
            longitude: Number,
            timezone: String,
            org: String,
            isp: String
        }
    },
    {
        timestamps: {
            createdAt: "visitedAt",
            updatedAt: false
        }
    }
);

export default mongoose.model("visitors", visitorSchema);
