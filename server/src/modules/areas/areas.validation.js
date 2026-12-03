import { z } from "zod";

export const createAreaSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  wardId: z.string().uuid("wardId must be a valid id"),
});

export const updateAreaSchema = createAreaSchema
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: "Provide at least one field to update" });

export const listAreasQuerySchema = z.object({
  wardId: z.string().uuid("wardId must be a valid id").optional(),
});