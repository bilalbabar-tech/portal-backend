import mongoose from "mongoose";
import mediaSchema from "./media.model.js";

const jobDescriptionSchema = new mongoose.Schema(
  {
    summary: {
      type: String,
      trim: true,
      // required: true,
    },
    responsibilities: {
      type: String,
      trim: true,
      maxlength: [20000, "Job description cannot exceed 10000 characters"],
      // required: true,
    },
    effectiveDate: {
      type: Date,
      // default: Date.now,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
    },
  },
  { timestamps: true }
);

const salaryHistorySchema = new mongoose.Schema(
  {
    effectiveDate: {
      type: Date,
      // required: true,
    },
    previousSalary: {
      type: Number,
      // required: true,
      min: 0,
    },
    newSalary: {
      type: Number,
      // required: true,
      min: 0,
    },
    reason: {
      type: String,
      trim: true,
      // required: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
    },
  },
  { timestamps: true }
);

const allowanceSchema = new mongoose.Schema(
  {
    carName: {
      type: String,
      // required: true,
      trim: true,
    },
    amount: {
      type: Number,
      // required: true,
      min: 0,
    },
    type: {
      type: String,
      enum: ["mobile", "car", "petrol"],
    },
    effectiveDate: {
      type: Date,
      // required: true,
    },
    km: {
      type: Number,
      min: 0
    },
    litre: {
      type: Number,
      min: 0
    },
    model: {
      type: Number,
      min: 0
    },
    registrationNo: {
      type: String,
    },
    endDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const promotionSchema = new mongoose.Schema(
  {
    effectiveDate: {
      type: Date,
      // required: true,
    },
    previousDesignation: {
      type: String,
      // required: true,
    },
    newDesignation: {
      type: String,
      // required: true,
    },
    previousDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    newDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },
    previousSalary: {
      type: Number,
      min: 0,
    },
    newSalary: {
      type: Number,
      min: 0,
    },
    reason: {
      type: String,
      trim: true,
    },
    remarks: {
      type: String,
      trim: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

const employeeDocumentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    files: {
      type: [mediaSchema],
      default: [],
    },

    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
    },
  },
  { timestamps: true }
);

const employeeSchema = new mongoose.Schema(
  {
    empPrefix: {
      type: String,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"]
    },
    phone: {
      type: String,
      trim: true,
    },
    emergencyPhone: {
      type: String,
      trim: true,
    },
    fatherName: {
      type: String,
      trim: true,
    },
    permanentAddress: {
      type: String,
      trim: true,
    },
    temporaryAddress: {
      type: String,
      trim: true,
    },
    cnic: {
      type: String,
      trim: true,
      unique: true,
      // sparse: true, // allows multiple docs without a cnic value during onboarding
    },
    cnicIssueDate: {
      type: Date,
      required: true,
    },
    cnicExpiryDate: {
      type: Date,
      required: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"]
    },
    maritalStatus: {
      type: String,
      enum: ["single", "married", "divorced", "widowed", "separated"]
    },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Role",
      required: [true, "Role is required"],
    },
    salary: {
      type: Number,
      required: true,
    },
    // Denormalized from station.company at creation time. Kept as its own field
    // (rather than only reachable via station) because "all employees at BNS"
    // or "all employees at Praetorian Aviation" is a common, direct query —
    // without this, every such query needs a populate/lookup through Station.
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    station: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Station',
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    designation: {
      type: String,
      required: true,
    },
    // Self-reference: an employee's manager is another Employee document
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null, // null for top-level roles (e.g. CEO) with no manager
    },
    joiningDate: {
      type: Date,
      required: true,
    },
    workingStatus: {
      type: String,
      enum: ['probation', 'permanent', 'contract', 'internship'],
      default: 'probation',
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'on_leave', 'terminated', 'resigned'],
      default: 'active',
    },
    profilePhotoUrl: {
      type: mediaSchema,
      default: null,
    },
    jobDescription: {
      type: jobDescriptionSchema,
      default: null,
    },
    jobDescriptionHistory: {
      type: [jobDescriptionSchema],
      default: [],
    },
    salaryHistory: {
      type: [salaryHistorySchema],
      default: [],
    },
    allowances: {
      type: [allowanceSchema],
      default: [],
    },
    promotions: {
      type: [promotionSchema],
      default: [],
    },
    documents: {
      type: [employeeDocumentSchema],
      default: [],
    },
  },
  { timestamps: true }
);

// Common query patterns: "active employees in station X" and "active employees at company Y"
employeeSchema.index({ station: 1, status: 1 });
employeeSchema.index({ company: 1, status: 1 });

const Employee = mongoose.model("Employee", employeeSchema);
export default Employee;
