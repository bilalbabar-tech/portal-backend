import jwt from "jsonwebtoken";
import ErrorResponse from "../utils/errorResponse.js";
import User from "../models/user.model.js";

export default async function auth(req, res, next) {
  const token = req.cookies?.accessToken;

  if (!token) {
    return next(
      new ErrorResponse("No access token was provided.", 401)
    );
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: "logistics-api",
      audience: "logistics-portal",
    });

    if (!decoded?.user?.userID || !decoded?.user?.userEmail) {
      return next(
        new ErrorResponse("Invalid access token.", 401)
      );
    }

    const user = await User.findById(decoded?.user?.userID)
      .select("_id email role tokenVersion portalAccess")
      .lean();

    const currentVersion = user.tokenVersion ?? 0;
    const tokenVersion = decoded?.user?.tokenVersion ?? 0;

    if (currentVersion !== tokenVersion) {
      return next(
        new ErrorResponse("Session expired. Please log in again.", 401)
      );
    }

    if (!user.portalAccess.includes('logistics-portal')) {
      return next(
        new ErrorResponse("You are not authorized to access the Logistics Portal.", 403)
      );
    }

    req.userID = decoded.user.userID;
    req.userEmail = decoded.user.userEmail;
    req.token = token;

    return next();
  } catch (err) {
    console.error("err", err)
    if (err instanceof ErrorResponse) {
      return next(err);
    }
    return next(
      new ErrorResponse("Invalid or expired access token.", 401)
    );
  }
}
