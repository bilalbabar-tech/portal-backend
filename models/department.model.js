import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true, // e.g. "Operations", "Sales", "HR"
    },
    station: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// A department name should be unique within a given branch, not globally
departmentSchema.index({ name: 1, station: 1 }, { unique: true });

const Department = mongoose.model("Department", departmentSchema);
export default Department;
