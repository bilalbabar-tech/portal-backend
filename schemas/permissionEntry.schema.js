import mongoose from "mongoose";

// Ye ek reusable "fragment" hai — Role aur UserPermission dono isay import karenge
// taake {module, actions} ka structure sirf ek jagah define ho
export const permissionEntrySchema = new mongoose.Schema(
  {
    module: {
      type: String,
      required: true, // e.g. "employees", "skill-matrix", "interviews"
    },
    actions: {
      type: [String],
      enum: ["view", "create", "edit", "delete"],
      default: [],
    },
  },
  { _id: false } // is sub-document ko apni alag _id nahi chahiye
);