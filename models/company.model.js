import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true, // e.g. "BNS Logistics", "Praetorian Aviation"
    },
    code: {
      type: String, // short code, e.g. "BNS", "PA" — useful for employee IDs, filters
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const Company = mongoose.model("Company", companySchema);
export default Company;
