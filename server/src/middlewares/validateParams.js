import { z } from "zod";
import { ApiError } from "../utils/ApiError.js";

const idSchema = z.string().uuid();

// Checks req.params.id is a UUID (prevents a Prisma error on malformed ids)
export const validateIdParam = (req, res, next) => {
  if (!idSchema.safeParse(req.params.id).success) {
    return next(new ApiError(400, "Invalid id format"));
  }
  next();
};

// Validates req.query. It does NOT overwrite req.query (read-only in Express 5).
export const validateQuery = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.query);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    return next(new ApiError(400, "Validation failed", details));
  }
  next();
};