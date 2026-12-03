import { z } from "zod";

const STATUSES = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "PENDING_VERIFICATION",
  "RESOLVED",
  "REJECTED",
];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const optionalCoord = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? Number(v) : undefined));

export const createComplaintSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters").max(150),
    description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000),
    address: z.string().trim().min(5, "Address must be at least 5 characters").max(255),
    areaId: z.string().uuid("areaId must be a valid id"),
    wasteTypeId: z.string().uuid("wasteTypeId must be a valid id"),
    latitude: optionalCoord,
    longitude: optionalCoord,
  })
  .refine(
    (d) => d.latitude === undefined || (Number.isFinite(d.latitude) && d.latitude >= -90 && d.latitude <= 90),
    { message: "Latitude must be a number between -90 and 90", path: ["latitude"] }
  )
  .refine(
    (d) => d.longitude === undefined || (Number.isFinite(d.longitude) && d.longitude >= -180 && d.longitude <= 180),
    { message: "Longitude must be a number between -180 and 180", path: ["longitude"] }
  )
  .refine((d) => (d.latitude === undefined) === (d.longitude === undefined), {
    message: "Provide both latitude and longitude, or neither",
    path: ["latitude"],
  });

export const updateStatusSchema = z
  .object({
    status: z.enum(STATUSES),
    note: z.string().trim().max(500).optional(),
  })
  .refine((d) => !["REJECTED", "PENDING_VERIFICATION"].includes(d.status) || (d.note && d.note.length > 0), {
    message: "A note is required for this status",
    path: ["note"],
  });

export const listComplaintsQuerySchema = z.object({
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  wardId: z.string().uuid("wardId must be a valid id").optional(),
  areaId: z.string().uuid("areaId must be a valid id").optional(),
  wasteTypeId: z.string().uuid("wasteTypeId must be a valid id").optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const myComplaintsQuerySchema = listComplaintsQuerySchema.pick({
  status: true,
  page: true,
  limit: true,
});