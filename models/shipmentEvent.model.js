
import mongoose from "mongoose";

const shipmentEventSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ShipmentOrder",
      required: true,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: [
        "draft",
        "booked",
        "pickup-scheduled",
        "picked-up",
        "in-transit",
        "at-destination",
        "out-for-delivery",
        "delivered",
        "on-hold",
        "cancelled",
        "exception",
      ],
    },
    location: {
      type: String,
      default: null,
      trim: true,
    },
    note: {
      type: String,
      default: "",
      trim: true,
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    occurredAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

shipmentEventSchema.index({
  shipmentId: 1,
  occurredAt: -1,
});

const ShipmentEvent = mongoose.model(
  "ShipmentEvent",
  shipmentEventSchema
);

export default ShipmentEvent;
