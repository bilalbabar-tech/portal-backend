import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            required: true,
        },
        publicId: {
            type: String,
            required: true,
        },
        resourceType: {
            type: String,
            enum: ["image", "video", "raw"],
            required: true,
        },
        format: String,
        originalName: String,
        mimeType: String,
        size: {
            type: Number,
            min: 0,
        },
    }, { timestamps: true }
);

export default mediaSchema;