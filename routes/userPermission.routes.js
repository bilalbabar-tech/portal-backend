import express from "express";
import userPermissionController from "../controllers/userPermission.controller.js";

const router = express.Router();

router.get("/:employeeId/overrides", userPermissionController.getOverrides);
router.put("/:employeeId/overrides", userPermissionController.updateOverrides);
router.put("/:employeeId/role", userPermissionController.updateUserRole);

export default router;