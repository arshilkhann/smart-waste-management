import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { validateIdParam, validateQuery } from "../../middlewares/validateParams.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import { createAreaSchema, updateAreaSchema, listAreasQuerySchema } from "./areas.validation.js";
import { listAreas, getArea, createArea, updateArea, deleteArea } from "./areas.controller.js";

const router = Router();

router.use(authenticate);

// GET /areas?wardId=<uuid> feeds the cascading ward -> area dropdown
router.get("/", validateQuery(listAreasQuerySchema), asyncHandler(listAreas));
router.get("/:id", validateIdParam, asyncHandler(getArea));

router.post("/", authorize("ADMIN"), validate(createAreaSchema), asyncHandler(createArea));
router.patch("/:id", authorize("ADMIN"), validateIdParam, validate(updateAreaSchema), asyncHandler(updateArea));
router.delete("/:id", authorize("ADMIN"), validateIdParam, asyncHandler(deleteArea));

export default router;