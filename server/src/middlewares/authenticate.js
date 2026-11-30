import { verifyAccessToken } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {prisma} from "../config/prisma.ts"; // use the same import form that worked in auth.service.js

export const authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required");
  }

  let payload;
  try {
    payload = verifyAccessToken(header.split(" ")[1]);
  } catch {
    throw new ApiError(401, "Invalid or expired token");
  }

  // Load the user fresh from the DB: the role comes from the database, never from the token
  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, fullName: true, email: true, phone: true, role: true, createdAt: true },
  });
  if (!user) throw new ApiError(401, "User no longer exists");

  req.user = user;
  next();
});