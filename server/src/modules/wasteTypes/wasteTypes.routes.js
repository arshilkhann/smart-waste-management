import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { validateIdParam } from "../../middlewares/validateParams.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import { createWasteTypeSchema, updateWasteTypeSchema } from "./wasteTypes.validation.js";
import {
  listWasteTypes,
  getWasteType,
  createWasteType,
  updateWasteType,
  deleteWasteType,
} from "./wasteTypes.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", asyncHandler(listWasteTypes));
router.get("/:id", validateIdParam, asyncHandler(getWasteType));

router.post("/", authorize("ADMIN"), validate(createWasteTypeSchema), asyncHandler(createWasteType));
router.patch("/:id", authorize("ADMIN"), validateIdParam, validate(updateWasteTypeSchema), asyncHandler(updateWasteType));
router.delete("/:id", authorize("ADMIN"), validateIdParam, asyncHandler(deleteWasteType));

export default router;