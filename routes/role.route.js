import express from "express";
import roleController from "../controllers/role.controller.js";

const router = express.Router();

// Role Routes
router.get("/", roleController.getAllRoles);
router.post("/", roleController.createRole);
router.put("/:roleId", roleController.updateRole);
router.delete("/:roleId", roleController.deleteRole);

// Manager Routes
router.get("/manager/:stId/:deptId", roleController.getManagerByDepartSt);

export default router;