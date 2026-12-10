import mongoose from "mongoose";
import { permissionEntrySchema } from "../schemas/permissionEntry.schema.js";

const RoleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Role name is required"],
      unique: true,
      trim: true, // e.g. "Super Admin", "Sales Manager", "HR Executive"
    },
    permissions: {
      type: [permissionEntrySchema], // shared structure use ho raha hai
      default: [],
    },
    isSystemRole: {
      type: Boolean,
      default: false, // true = ye role delete/edit nahi ho sakta (e.g. Super Admin)
    },
    isSoftDelete: {
      type: Boolean,
      default: false,
    }
  },
  { timestamps: true }
);

const Role = mongoose.model("Role", RoleSchema);
export default Role;