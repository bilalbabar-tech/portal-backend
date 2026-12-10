const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const csrfOrigin = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const allowedOrigin = process.env.FRONTEND_URL;
  const origin = req.get("Origin");

  // if (!allowedOrigin || !origin || origin !== allowedOrigin) {
  //   return res.status(403).json({
  //     success: false,
  //     message: "Request origin is not allowed.",
  //   });
  // }

  // Browser-based API requests should send JSON.
  // This is an additional check, not a replacement for Origin validation.
  if (!req.is("application/json")) {
    return res.status(415).json({
      success: false,
      message: "Content-Type must be application/json.",
    });
  }

  return next();
};

export default csrfOrigin;