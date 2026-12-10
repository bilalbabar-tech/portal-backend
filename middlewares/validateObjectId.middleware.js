import ErrorResponse from "../utils/errorResponse.js";
import mongoose from "mongoose";

const validateObjectId = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next(new ErrorResponse("Invalid Employee ID format.", 400));
  }
  next();
};

export default validateObjectId;
