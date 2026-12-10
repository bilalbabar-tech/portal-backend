// middlewares/employeeAttachments.middleware.js

import multer from "multer";
import path from "path";
import fs from "fs";
import ErrorResponse from "../utils/errorResponse.js";

const uploadDirectory = path.join(
  process.cwd(),
  "uploads",
  "employee-attachments"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${file.fieldname}-${Date.now()}-${Math.round(
      Math.random() * 1e9
    )}${extension}`;

    callback(null, uniqueName);
  },
});

const allowedFileTypes = {
  cnicImage: {
    extensions: [".png", ".jpg", ".jpeg"],
    mimeTypes: ["image/png", "image/jpeg"],
  },

  resume: {
    extensions: [".pdf", ".doc", ".docx"],
    mimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  },

  educationalCertificates: {
    extensions: [".pdf", ".doc", ".docx"],
    mimeTypes: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  },
};

const fileFilter = (req, file, callback) => {
  const rules = allowedFileTypes[file.fieldname];

  if (!rules) {
    return callback(
      new ErrorResponse(`Invalid attachment field: ${file.fieldname}`, 400)
    );
  }

  const extension = path.extname(file.originalname).toLowerCase();

  const validExtension = rules.extensions.includes(extension);
  const validMimeType = rules.mimeTypes.includes(file.mimetype);

  if (!validExtension || !validMimeType) {
    return callback(
      new ErrorResponse(
        `Invalid file format for ${file.fieldname}. Allowed formats: ${rules.extensions.join(
          ", "
        )}`,
        400
      )
    );
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // maximum 10 MB per file
    files: 12, // 1 CNIC + 1 resume + maximum 10 certificates
  },
});

export const uploadEmployeeAttachments = upload.fields([
  {
    name: "cnicImage",
    maxCount: 1,
  },
  {
    name: "resume",
    maxCount: 1,
  },
  {
    name: "educationalCertificates",
    maxCount: 10,
  },
]);