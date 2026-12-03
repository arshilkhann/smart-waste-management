import express from "express";
import cors from "cors";
import { prisma } from "./config/prisma.ts";
import complaintRoutes from "./modules/complaints/complaints.routes.js";
import { uploadsRoot } from "./middlewares/upload.js";
import { ApiError } from "./utils/ApiError.js";
import authRoutes from "./modules/auth/auth.routes.js";
import wardRoutes from "./modules/wards/wards.routes.js";
import areaRoutes from "./modules/areas/areas.routes.js";
import wasteTypeRoutes from "./modules/wasteTypes/wasteTypes.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());

// Serve uploaded photos. Filenames are random UUIDs, so they can't be guessed, but anyone with the URL can view one.
app.use("/uploads", express.static(uploadsRoot));

// Basic API health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Smart Waste Management API is running",
  });
});

// Database health check
app.get("/api/v1/health/db", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "PostgreSQL database connected successfully",
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});



// Feature routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/wards", wardRoutes);
app.use("/api/v1/areas", areaRoutes);
app.use("/api/v1/waste-types", wasteTypeRoutes);
app.use("/api/v1/complaints", complaintRoutes);

// Unknown route -> JSON 404 instead of Express's HTML page
app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
});

// must be the LAST app.use
app.use(errorHandler);

export default app;