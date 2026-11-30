import { prisma } from "./config/prisma.ts";

async function testDatabase() {
  try {
    const result = await prisma.$queryRaw`
      SELECT 1 AS connected
    `;
    console.log("Database connected successfully!");
    console.log("Query result:", result);
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    await prisma.$disconnect();
  }
}
testDatabase();