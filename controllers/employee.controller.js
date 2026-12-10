import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as employeeService from "../services/employee.service.js";
import { Response } from "../utils/response.js";

export const getEmployees = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.get(req.query, session);
  Response(res, true, result);
}, false);

export const getEmployeeRolePerm = asyncHandler(async (req, res, next) => {
  const session = req.session;
  const result = await employeeService.getEmpRolePermissions(req.query, session);
  Response(res, true, result);
}, false);

export const getEmployeeDetail = asyncHandler(async (req, res, next) => {
  const { empId } = req.params;
  const { fields, populate } = req.body;
  const result = await employeeService.getEmployeeDetail(empId, fields, populate);
  Response(res, true, result);
}, false);
