import { z } from "zod";

export const createWardSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  wardCode: z.string().trim().toUpperCase().min(2, "Ward code must be at least 2 characters").max(20),
});

export const updateWardSchema = createWardSchema
  .partial()
  .refine((d) => Object.keys(d).length > 0, { message: "Provide at least one field to update" });