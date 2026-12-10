import mongoose from "mongoose";
import { permissionEntrySchema } from "../schemas/permissionEntry.schema.js";

const userPermissionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // har employee ki sirf ek hi overrides document ho sakti hai
    },
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
      unique: true, // har employee ki sirf ek hi overrides document ho sakti hai
    },
    grant: {
      type: [permissionEntrySchema], // Role ki base permission se ZAYDA access
      default: [],
    },
    revoke: {
      type: [permissionEntrySchema], // Role ki base permission mein se HATANI hai
      default: [],
    },
  },
  { timestamps: true }
);


const UserPermission = mongoose.model("UserPermission", userPermissionSchema);
export default UserPermission;