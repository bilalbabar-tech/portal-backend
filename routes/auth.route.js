import { Router } from "express";
import * as controller from "../controllers/auth.controller.js";
import validateBodyMiddleware from "../middlewares/validation.middleware.js";
import auth from "../middlewares/auth.middleware.js";
import { loginLimiter, otpLimiter, strictLimiter } from "../middlewares/expressRateLimiter.middleware.js";

const router = Router();

router.post("/login", loginLimiter, validateBodyMiddleware(), controller.login);
router.post("/verify-otp", otpLimiter, validateBodyMiddleware(), controller.verifyOTP);
router.post("/resend-otp", otpLimiter, validateBodyMiddleware(), controller.resendOTP);
router.post("/logout", auth, controller.logout);
router.get("/fetch-profile", auth, controller.fetchProfile);

export default router;
