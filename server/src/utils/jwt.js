import jwt from "jsonwebtoken";

export const signAccessToken = (user) =>
  jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET);