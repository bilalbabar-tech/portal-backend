import mongoose from "mongoose";

const shipmentOrderSchema = new mongoose.Schema(
    {
        masterAirwayBillNumber: {
            type: String,
        },
        studyName: {
            type: String,
            required: true
        },
        airwayBillNumber: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        shipper: {
            type: String,
            required: true
        },
        pickupLocation: {
            type: String,
            required: true
        },
        origin: {
            type: String,
            required: true
        },
        consignee: {
            type: String,
            required: true
        },
        dropoffLocation: {
            type: String,
            required: true
        },
        destination: {
            type: String,
            required: true
        },
        // pieceNo: {
        //     type: Number,
        //     required: true
        // },
        weight: {
            type: Number,
            required: true,
            min: 0,
        },
        description: {
            type: String,
            required: true
        },
        temperature: {
            type: String,
            required: true
        },
        shipmentDate: {
            type: Date,
            required: true,
        },
        status: {
            type: String,
            enum: [
                "in-progress",
                "completed",
                "pending",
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
                "exception"
            ],
            required: true,
            default: 'pending',
        },
        typeOfBox: [
            {
                boxType: {
                    type: String,
                    required: true,
                    trim: true,
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                length: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                width: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                height: {
                    type: Number,
                    required: true,
                    min: 1,
                },
            },
        ],
        dimension: {
            // length: { type: Number, required: true, min: 0 },
            // width: { type: Number, required: true, min: 0 },
            // height: { type: Number, required: true, min: 0 },
            volumetricWeight: { type: Number, required: true, min: 0 },
        },
        declareValue: {
            type: Number,
            required: true,
            min: 0
        },
        declareValueType: {
            type: String,
            required: true,
            enum: ["PKR", "USD", "EUR", "GBP", "AED"]
        },
        estimatedPickupTime: {
            type: Date
        },
        pickupTime: {
            type: Date
        },
        cutOffTime: {
            type: Date
        },
        estimatedTimeDeparture: {
            type: Date
        },
        departedAsPlanned: {
            type: Boolean,
            default: false
        },
        estimatedTimeArrival: {
            type: Date
        },
        arrivedAsPlanned: {
            type: Boolean,
            default: false
        },
        deliverDateTime: {
            type: Date
        },
        transportDetail: {
            driverName: { type: String },
            vehicleRegNo: { type: String },
            startKM: { type: Number },
            endKM: { type: Number },
            estimatedTimeArrival: { type: Date },
            estimatedTimeDeparture: { type: Date },
        },
        modeOfTransport: {
            type: String,
            required: true,
            enum: ["air", "sea", "road"],
            default: "air"
        },
        shipmentDirection: {
            type: String,
            required: true,
            enum: ["import", "export", "transit", "domestic"],
        },
        createdBy: {
            name: {
                type: String,
                required: true,
            },
            email: {
                type: String,
                required: true
            },
            employeeId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Employee',
                required: true,
            }
        },
        notifyUsers: [
            {
                type: String,
            }
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

const ShipmentOrder = mongoose.model("ShipmentOrder", shipmentOrderSchema);
export default ShipmentOrder;
