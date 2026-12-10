import Employee from "../models/employee.model.js"
import ErrorResponse from "../utils/errorResponse.js";
import mongoose from "mongoose";
import paginate from "../utils/paginate.js";

export const get = async (data, session) => {
  const {
    sortByCompany,
    sortByStation,
    sortByDepartment,
    page,
    limit,
  } = data;

  const filter = {};

  if (sortByCompany) {
    if (!mongoose.isValidObjectId(sortByCompany)) {
      throw new Error("Invalid company ID");
    }

    filter.company = sortByCompany;
  }

  if (sortByStation) {
    if (!mongoose.isValidObjectId(sortByStation)) {
      throw new Error("Invalid station ID");
    }

    filter.station = sortByStation;
  }

  if (sortByDepartment) {
    if (!mongoose.isValidObjectId(sortByDepartment)) {
      throw new Error("Invalid department ID");
    }

    filter.department = sortByDepartment;
  }

  const result = await paginate({
    model: Employee,
    query: filter,
    sort: { createdAt: -1 },
    populate: [
      { path: "company" },
      { path: "station" },
      { path: "department" },
      { path: "manager" },
    ],
    reqQuery: { page, limit },
  });

  return result;
};

export const getEmpRolePermissions = async (data, session) => {
  const employees = await Employee.find().select('name role').lean();
  return employees;
};

export const getEmployeeDetail = async (empId, fields = [], populate = {}) => {
  if (!mongoose.Types.ObjectId.isValid(empId)) {
    throw new ErrorResponse("Invalid employee ID", 400);
  }
  if (!empId) {
    throw new ErrorResponse("Employee ID is required.", 400);
  }

  // Employee schema allowed fields
  const allowedFields = [
    "empPrefix",
    "name",
    "email",
    "phone",
    "emergencyPhone",
    "fatherName",
    "permanentAddress",
    "temporaryAddress",
    "cnic",
    "dob",
    "cnicIssueDate",
    "cnicExpiryDate",
    "gender",
    "maritalStatus",
    "role",
    "salary",
    "salaryHistory",
    "company",
    "station",
    "department",
    "designation",
    "manager",
    "joiningDate",
    "workingStatus",
    "status",
    "profilePhotoUrl",
    "jobDescription",
    "documents",
    "createdAt",
    "updatedAt",
    "allowances"
  ];

  // Allowed populate fields
  const allowedPopulate = {
    role: ["name", "permissions"],
    company: ["name", "logo"],
    station: ["name", "address"],
    department: ["name"],
    manager: ["name", "email", "designation"]
  };

  // Validate fields
  if (!Array.isArray(fields)) {
    throw new ErrorResponse("Fields must be an array.", 400);
  }

  const invalidFields = fields.filter(
    field => !allowedFields.includes(field)
  );

  if (invalidFields.length) {
    throw new ErrorResponse(`Invalid employee fields: ${invalidFields.join(", ")}`, 400);
  }

  // Build employee query
  let query = Employee.findById(empId);

  if (fields.length) {
    query = query.select(fields.join(" "));
  }

  // Dynamic populate
  if (typeof populate !== "object" || populate === null || Array.isArray(populate)) {
    throw new ErrorResponse("Populate must be an object.", 400);
  }

  for (const [path, requestedFields] of Object.entries(populate)) {

    if (!allowedPopulate[path]) {
      throw new ErrorResponse(`Invalid populate path: ${path}`, 400);
    }

    if (!Array.isArray(requestedFields)) {
      throw new ErrorResponse(
        `Populate fields for ${path} must be an array.`,
        400
      );
    }

    const invalidPopulateFields = requestedFields.filter(
      field => !allowedPopulate[path].includes(field)
    );

    if (invalidPopulateFields.length) {
      throw new ErrorResponse(
        `Invalid ${path} fields: ${invalidPopulateFields.join(", ")}`,
        400
      );
    }

    query = query.populate({
      path,
      select: requestedFields.join(" ")
    });
  }

  const employee = await query;
  if (!employee) {
    throw new ErrorResponse("This employee id doesn't exist.", 404);
  }

  return employee;
};