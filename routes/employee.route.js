import { Router } from "express";
import * as controller from "../controllers/employee.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import { strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";
import auth from "../middlewares/auth.middleware.js";

const router = Router();

// Employee
router.get("/", controller.getEmployees);
router.get("/fetch-emp-role-permissions", auth, controller.getEmployeeRolePerm);

// Employee Details
router.post("/:empId", controller.getEmployeeDetail)

export default router;