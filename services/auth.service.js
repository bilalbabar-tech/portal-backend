import bcrypt from "bcryptjs";
import crypto from "crypto";
import User from "../models/user.model.js";
import ErrorResponse from "../utils/errorResponse.js";
import { generateToken } from "../utils/generateToken.js";
import permissionService from "./permission.service.js";
import "../models/role.model.js";
import "../models/employee.model.js";

import {
  generateOTP,
  generateChallengeId,
  hashChallengeId,
  hashOTP,
  compareOTP,
} from "../utils/otp.js";

import { sendLoginOTPEmail } from "../emailServices/email.service.js";
import LoginOTP from "../models/LoginOtp.model.js";

// export const login = async ({ email, password, role }) => {
//   const user = await User.findOne({ email })
//     .select('passwordHash email role tokenVersion')
//     .populate('role', 'name')
//     .populate('employeeId', 'name')
//     .lean();

//   if (!user) {
//     throw new ErrorResponse("Invalid credentials.", 401);
//   }

//   const ok = await bcrypt.compare(password, user.passwordHash);
//   if (!ok) {
//     throw new ErrorResponse("Invalid credentials.", 401);
//   }

//   const token = generateToken(user);
//   return {
//     user: { id: user._id, name: user.employeeId.name, email: user.email, role: user.role },
//     token,
//   };
// };

export const login = async ({ email, password, role }) => {
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  })
    .select("passwordHash email role tokenVersion employeeId portalAccess")
    .populate("role", "name")
    .populate("employeeId", "name")
    .lean();

  if (!user) {
    throw new ErrorResponse("Invalid credentials.", 401);
  }

  const ok = await bcrypt.compare(password, user.passwordHash);

  if (!ok) {
    throw new ErrorResponse("Invalid credentials.", 401);
  }

  if(!user.portalAccess.includes('logistics-portal')) {
    throw new ErrorResponse("You have not access to this portal.", 401);
  }

  // Optional role validation
  if (role && user.role?.name !== role) {
    throw new ErrorResponse("Invalid credentials.", 401);
  }

  if (!process.env.OTP_SECRET) {
    throw new ErrorResponse("OTP configuration missing.", 500);
  }

  const otp = generateOTP();
  const challengeId = generateChallengeId();

  const challengeIdHash = hashChallengeId(challengeId);
  const otpHashValue = hashOTP(otp, challengeId);

  const expiryMinutes = Number(
    process.env.OTP_EXPIRY_MINUTES || 5
  );

  const expiresAt = new Date(
    Date.now() + expiryMinutes * 60 * 1000
  );

  // Invalidate previous pending OTP challenges
  await LoginOTP.deleteMany({
    userId: user._id,
  });

  // Save new OTP challenge
  await LoginOTP.create({
    userId: user._id,
    challengeIdHash,
    otpHash: otpHashValue,
    expiresAt,
    attempts: 0,
    resendCount: 0,
    lastSentAt: new Date(),
  });

  console.log('this is otp', otp)

  try {
    await sendLoginOTPEmail({
      email: user.email,
      name: user.employeeId?.name || "User",
      otp,
    });
  } catch (error) {
    await LoginOTP.deleteOne({ challengeIdHash });

    console.error("OTP email sending failed:", error);

    throw new ErrorResponse(
      "Unable to send verification code. Please try again.",
      503
    );
  }

  return {
    requiresOTP: true,
    challengeId,
    otp,
    message: "Verification code sent to your registered email.",
  };
};

export const verifyLoginOTP = async ({
  challengeId,
  otp,
}) => {
  if (!/^\d{6}$/.test(String(otp))) {
    throw new ErrorResponse("Invalid verification code.", 400);
  }

  const challengeIdHash = hashChallengeId(challengeId);

  const otpRecord = await LoginOTP.findOne({
    challengeIdHash,
  });

  if (!otpRecord) {
    throw new ErrorResponse(
      "Invalid or expired verification session.",
      400
    );
  }

  if (otpRecord.expiresAt <= new Date()) {
    await LoginOTP.deleteOne({ _id: otpRecord._id });

    throw new ErrorResponse("OTP has expired.", 400);
  }

  const maxAttempts = Number(
    process.env.OTP_MAX_ATTEMPTS || 5
  );

  if (otpRecord.attempts >= maxAttempts) {
    await LoginOTP.deleteOne({ _id: otpRecord._id });

    throw new ErrorResponse(
      "Maximum verification attempts exceeded. Please login again.",
      429
    );
  }

  const isValid = compareOTP(
    String(otp),
    challengeId,
    otpRecord.otpHash
  );

  if (!isValid) {
    otpRecord.attempts += 1;

    if (otpRecord.attempts >= maxAttempts) {
      await LoginOTP.deleteOne({ _id: otpRecord._id });

      throw new ErrorResponse(
        "Maximum verification attempts exceeded. Please login again.",
        429
      );
    }

    await otpRecord.save();

    throw new ErrorResponse(
      `Invalid OTP. ${maxAttempts - otpRecord.attempts} attempts remaining.`,
      400
    );
  }

  // Fetch current user details
  const user = await User.findById(otpRecord.userId)
    .select("email role tokenVersion employeeId")
    .populate("role", "name")
    .populate("employeeId", "name")
    .lean();

  if (!user) {
    await LoginOTP.deleteOne({ _id: otpRecord._id });

    throw new ErrorResponse("User not found.", 404);
  }

  // Generate JWT only after successful OTP verification
  // const token = generateToken(user);

  // Consume OTP challenge
  // await LoginOTP.deleteOne({ _id: otpRecord._id });

  const consumedOTP = await LoginOTP.findOneAndDelete({
    _id: otpRecord._id,
    otpHash: otpRecord.otpHash,
    expiresAt: { $gt: new Date() },
  });

  if (!consumedOTP) {
    throw new ErrorResponse(
      "OTP already used or expired.",
      400
    );
  }

  const token = generateToken(user);

  return {
    token,
    user: {
      id: user._id,
      name: user.employeeId?.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const resendLoginOTP = async ({ challengeId }) => {
  const challengeIdHash = hashChallengeId(challengeId);

  const otpRecord = await LoginOTP.findOne({
    challengeIdHash,
  });

  if (!otpRecord) {
    throw new ErrorResponse(
      "Invalid or expired verification session.",
      400
    );
  }

  if (otpRecord.expiresAt <= new Date()) {
    await LoginOTP.deleteOne({ _id: otpRecord._id });

    throw new ErrorResponse("OTP has expired. Please login again.", 400);
  }

  const cooldownSeconds = Number(
    process.env.OTP_RESEND_COOLDOWN_SECONDS || 60
  );

  const secondsSinceLastSent = Math.floor(
    (Date.now() - otpRecord.lastSentAt.getTime()) / 1000
  );

  if (secondsSinceLastSent < cooldownSeconds) {
    const remainingSeconds = cooldownSeconds - secondsSinceLastSent;

    throw new ErrorResponse(
      `Please wait ${remainingSeconds} seconds before requesting another OTP.`,
      429
    );
  }

  // Maximum 5 resends per challenge
  if (otpRecord.resendCount >= 5) {
    throw new ErrorResponse(
      "Resend limit exceeded. Please login again.",
      429
    );
  }

  const user = await User.findById(otpRecord.userId)
    .select("email employeeId")
    .populate("employeeId", "name")
    .lean();

  if (!user) {
    await LoginOTP.deleteOne({ _id: otpRecord._id });

    throw new ErrorResponse("User not found.", 404);
  }

  const newOTP = generateOTP();
  const newOTPHash = hashOTP(newOTP, challengeId);

  // Update database with new OTP
  otpRecord.otpHash = newOTPHash;
  otpRecord.attempts = 0;
  otpRecord.resendCount += 1;
  otpRecord.lastSentAt = new Date();

  // Do not extend original expiry
  await otpRecord.save();

  try {
    await sendLoginOTPEmail({
      email: user.email,
      name: user.employeeId?.name || "User",
      otp: newOTP,
    });
  } catch (error) {
    console.error("OTP resend failed:", error);

    // Invalidate challenge if email delivery fails
    await LoginOTP.deleteOne({ _id: otpRecord._id });

    throw new ErrorResponse(
      "Unable to resend verification code.",
      503
    );
  }

  return {
    message: "A new verification code has been sent.",
  };
};

export const logout = async (token) => {
  // await BlackList.create({ token });
  // return {
  //   message: "Logout successfully."
  // };
};

export const fetchMyProfile = async (userId) => {
  const user = await User.findById(userId).populate("role employeeId").select("-password");
  if (!user) {
    throw new ErrorResponse("User not found", 404);
  }

  const permissionsMap = await permissionService.getUserPermissions(user);


  const permissions = permissionService.permissionsMapToObject(permissionsMap);
  // const permissions = []

  return {
    user,
    permissions
  };
};