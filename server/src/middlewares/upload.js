import multer from "multer";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ApiError } from "../utils/ApiError.js";

// server/uploads (this file is server/src/middlewares)
export const uploadsRoot = fileURLToPath(new URL("../../uploads", import.meta.url));
const complaintsDir = path.join(uploadsRoot, "complaints");
fs.mkdirSync(complaintsDir, { recursive: true });

const EXT = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, complaintsDir),
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${EXT[file.mimetype]}`),
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!EXT[file.mimetype]) {
      return cb(new ApiError(400, "Only JPEG, PNG or WebP images are allowed"));
    }
    cb(null, true);
  },
});