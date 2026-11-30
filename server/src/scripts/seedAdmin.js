import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../config/prisma.ts"; // same import form as above

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  process.exit(1);
}

const passwordHash = await bcrypt.hash(password, 12);

const admin = await prisma.user.upsert({
  where: { email },
  update: {},
  create: { fullName: "System Admin", email, passwordHash, role: "ADMIN" },
});

console.log(`Admin ready: ${admin.email}`);
await prisma.$disconnect();