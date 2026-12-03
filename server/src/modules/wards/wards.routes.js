import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { validateIdParam } from "../../middlewares/validateParams.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import { createWardSchema, updateWardSchema } from "./wards.validation.js";
import { listWards, getWard, createWard, updateWard, deleteWard } from "./wards.controller.js";

const router = Router();

router.use(authenticate); // every route needs a login

// Any logged-in role can read (used by the complaint form)
router.get("/", asyncHandler(listWards));
router.get("/:id", validateIdParam, asyncHandler(getWard));

// Admin only
router.post("/", authorize("ADMIN"), validate(createWardSchema), asyncHandler(createWard));
router.patch("/:id", authorize("ADMIN"), validateIdParam, validate(updateWardSchema), asyncHandler(updateWard));
router.delete("/:id", authorize("ADMIN"), validateIdParam, asyncHandler(deleteWard));

export default router;