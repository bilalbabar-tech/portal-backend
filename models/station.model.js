import mongoose from "mongoose";

const stationSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true, // every station belongs to exactly one company (BNS or Praetorian Aviation)
    },
    name: {
      type: String,
      required: true,
      trim: true, // e.g. "Karachi - Clifton", "Lahore"
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Station name only needs to be unique within a company, not globally —
// both companies could reasonably have a "Lahore" branch
stationSchema.index({ name: 1, company: 1 }, { unique: true });

const Station = mongoose.model("Station", stationSchema);
export default Station;
