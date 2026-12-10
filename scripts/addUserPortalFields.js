
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import User from "../models/user.model.js";

const addUserPortalFields = async () => {
    try {
        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully.");

        const result = await User.updateMany(
            {
                $or: [
                    { userType: { $exists: false } },
                    { portalAccess: { $exists: false } }
                ]
            },
            {
                $set: {
                    userType: "employee",
                    portalAccess: ["hrm-portal"]
                }
            }
        );

        console.log("Migration completed successfully!");
        console.log("Matched Documents:", result.matchedCount);
        console.log("Modified Documents:", result.modifiedCount);

    } catch (error) {
        console.error("Migration failed:", error);
    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed.");
    }
};

addUserPortalFields();
