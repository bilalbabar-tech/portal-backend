import jwt from "jsonwebtoken";

const generateToken = (user) => {
  const accessTokenExpiration = process.env.ACCESS_TOKEN_EXPIRATION || "30d";

  const accessToken = jwt.sign(
    {
      user: {
        userEmail: user.email,
        userID: user._id,
        role: user.role,
        tokenVersion: user.tokenVersion ?? 0,
      },
    },
    process.env.JWT_SECRET,
    {
      expiresIn: accessTokenExpiration,
      algorithm: "HS256",
      // expiresIn: "15m",
      issuer: "logistics-api",
      audience: "logistics-portal",
    }
  );
  return accessToken;
};

export { generateToken };
