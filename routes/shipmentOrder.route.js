import { Router } from "express";
import * as controller from "../controllers/shipmentOrder.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import auth from "../middlewares/auth.middleware.js";
import { strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";

const router = Router();

router.post("/", validateBodyMiddleware(["estimatedPickupTime", "pickupTime", "cutOffTime", "estimatedTimeDeparture", "estimatedTimeArrival", "deliverDateTime"]), controller.shipmentOrderPost);
router.get("/", auth, controller.shipmentOrderGet);
router.put("/:shipmentOrderId", auth, controller.shipmentOrderUpdate);
router.get("/analytics/overview", auth, controller.getAnalyticsOverview);

export default router;
