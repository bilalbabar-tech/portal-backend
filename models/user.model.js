import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
      // unique: true, // one login per employee
    },
    // prefixId: {
    //   type: String,
    //   required: true,
    // },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned by default on queries
    },
    // role: {
    //   type: String,
    //   enum: ['ceo', 'hr', 'finance', 'sale-executive', 'cargo-executive', 'sale-cargo-executive', 'manager', 'employee', 'admin-executive', 'admin-assistant', 'manager-operations', 'team-member'],
    //   required: true,
    //   default: 'team-member',
    // },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: [true, "Role is required"],
    },

    // Ye naya field ADD karein (kahin bhi schema ke andar, e.g. role field ke neeche):
    additionalPermissions: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserPermission",
      default: null, // 90% employees ke liye ye hamesha null rahega
    },
    isActive: {
      type: Boolean,
      default: true, // flip to false to disable login without deleting the record
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    userType: {
      type: String,
      enum: ["employee", "client"],
      default: "employee"
    },
    portalAccess: {
      type: [String],
      enum: ["logistics-portal", "hrm-portal"],
      default: []
    },
    lastLoginAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
