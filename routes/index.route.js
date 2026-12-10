import { Router } from "express";
import shipmentOrderRoutes from "./shipmentOrder.route.js";
import authRoutes from "./auth.route.js"
import roleRoutes from "./role.route.js"
import employeeRoutes from "./employee.route.js";
import userPermissionRoutes from "./userPermission.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/shipment-order", shipmentOrderRoutes);
router.use("/role", roleRoutes);
router.use("/employee", employeeRoutes);
router.use("/user-permissions", userPermissionRoutes);

export default router;
