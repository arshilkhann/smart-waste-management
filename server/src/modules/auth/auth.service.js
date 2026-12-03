import bcrypt from "bcrypt";
import {prisma} from "../../config/prisma.ts";
import { ApiError } from "../../utils/ApiError.js";
import { signAccessToken } from "../../utils/jwt.js";

const SALT_ROUNDS = 12;

export const registerCitizen = async ({ fullName, email, password, phone }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (err.code === "P2002") throw new ApiError(409, "Email or phone number is already registered");

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    return await prisma.user.create({
      data: { fullName, email, passwordHash, phone, role: "CITIZEN" }, // role hardcoded
      select: { id: true, fullName: true, email: true, phone: true, role: true, createdAt: true },
    });
  } catch (err) {
    // Two simultaneous requests can both pass the check above; the DB unique constraint catches it
    if (err.code === "P2002") throw new ApiError(409, "Email is already registered");
    throw err;
  }
};

export const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  // Same message for "no such email" and "wrong password" so attackers can't discover which emails exist
  const invalid = new ApiError(401, "Invalid email or password");
  if (!user) throw invalid;

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw invalid;

  const { passwordHash, ...safeUser } = user;
  return { user: safeUser, token: signAccessToken(user) };
};