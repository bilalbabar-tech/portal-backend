import "dotenv/config";
import asyncHandler from "../middlewares/asynchandler.middleware.js";
import * as authService from "../services/auth.service.js";
import { Response } from "../utils/response.js";
import User from "../models/user.model.js";

// export const login = asyncHandler(async (req, res, next) => {
//   const { email, password, role } = req.body;
//   const result = await authService.login({ email, password, role });
  
//   const { token, ...safeResult } = result;

//   const isProduction = process.env.NODE_ENV === "production";

//     res.cookie("accessToken", token, {
//     httpOnly: true,
//     secure: process.env.COOKIE_SECURE === "true" || isProduction,
//     sameSite: process.env.COOKIE_SAME_SITE || "lax",
//     maxAge: Number(
//       process.env.ACCESS_TOKEN_COOKIE_MAX_AGE_MS ||
//         30 * 24 * 60 * 60 * 1000
//     ),
//     path: "/",
//   });

//   Response(res, true, safeResult);
// });


// Cookie configuration
const setAccessTokenCookie = (res, token) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("accessToken", token, {
    httpOnly: true,
    // secure: process.env.COOKIE_SECURE === "true" || isProduction,
    // sameSite: process.env.COOKIE_SAME_SITE || "lax",
    secure: isProduction,
    sameSite: isProduction ? "lax" : "lax",
    maxAge: Number(
      process.env.ACCESS_TOKEN_COOKIE_MAX_AGE_MS ||
        30 * 24 * 60 * 60 * 1000
    ),
    path: "/",
  });
};

// STEP 1: Login and send OTP
export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  const result = await authService.login({
    email,
    password,
    role,
  });

  Response(res, true, result);
});

// STEP 2: Verify OTP and generate JWT
export const verifyOTP = asyncHandler(async (req, res) => {
  const { challengeId, otp } = req.body;

  const result = await authService.verifyLoginOTP({
    challengeId,
    otp,
  });

  const { token, ...safeResult } = result;

  setAccessTokenCookie(res, token);

  Response(res, true, safeResult);
});

// STEP 3: Resend OTP
export const resendOTP = asyncHandler(async (req, res) => {
  const { challengeId } = req.body;

  const result = await authService.resendLoginOTP({
    challengeId,
  });

  Response(res, true, result);
});


export const logout = asyncHandler(async (req, res, next) => {
  await User.updateOne(
    { _id: req.userID },
    { $inc: { tokenVersion: 1 } }
  );

  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true" ||
      process.env.NODE_ENV === "production",
    sameSite: process.env.COOKIE_SAME_SITE || "lax",
    path: "/",
  });

  Response(res, true, {
    message: "Logged out successfully.",
  });
});

export const fetchProfile = asyncHandler(async (req, res, next) => {
  const result = await authService.fetchMyProfile(req.userID);
  Response(res, true, result);
});