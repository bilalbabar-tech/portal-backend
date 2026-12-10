import crypto from "crypto";

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const generateChallengeId = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashChallengeId = (challengeId) => {
  return crypto
    .createHash("sha256")
    .update(challengeId)
    .digest("hex");
};

const hashOTP = (otp, challengeId) => {
  return crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(`${challengeId}:${otp}`)
    .digest("hex");
};

const compareOTP = (inputOTP, challengeId, storedHash) => {
  const inputHash = Buffer.from(
    hashOTP(inputOTP, challengeId),
    "hex"
  );

  const originalHash = Buffer.from(storedHash, "hex");

  return (
    inputHash.length === originalHash.length &&
    crypto.timingSafeEqual(inputHash, originalHash)
  );
};

export {
  generateOTP,
  generateChallengeId,
  hashChallengeId,
  hashOTP,
  compareOTP,
};