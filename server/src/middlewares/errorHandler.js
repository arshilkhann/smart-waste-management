import fs from "node:fs";
import { ApiError } from "../utils/ApiError.js";

export const errorHandler = (err, req, res, next) => {
  // A failed request must not leave its uploaded photo behind
  if (req.file?.path) fs.unlink(req.file.path, () => {});

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.details && { errors: err.details }),
    });
  }

  // Multer's own errors (file too large, wrong field name, ...)
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "Image must be 5 MB or smaller" : `Upload error: ${err.message}`;
    return res.status(400).json({ success: false, message });
  }

  // Malformed JSON body (thrown by express.json)
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON in request body" });
  }

  // Backstops for Prisma errors a service did not translate itself
  if (err.code === "P2002") {
    return res.status(409).json({ success: false, message: "A record with this value already exists" });
  }
  if (err.code === "P2003") {
    return res.status(409).json({
      success: false,
      message: "This record is linked to other records and cannot be changed or removed",
    });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ success: false, message: "Record not found" });
  }

  console.error(err); // full error stays in the server log only
  res.status(500).json({ success: false, message: "Internal server error" });
};