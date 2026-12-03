import { z } from "zod";

export const createWasteTypeSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50),
  description: z.string().trim().max(255).optional(),
});

export const updateWasteTypeSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(50).optional(),
    description: z.string().trim().max(255).nullable().optional(), // null clears it
  })
  .refine((d) => Object.keys(d).length > 0, { message: "Provide at least one field to update" });