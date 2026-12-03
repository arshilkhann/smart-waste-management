import { Router } from "express";

import { authenticate } from "../../middlewares/authenticate.js";
import { authorize } from "../../middlewares/authorize.js";
import { validate } from "../../middlewares/validate.js";
import { validateIdParam, validateQuery } from "../../middlewares/validateParams.js";
import { upload } from "../../middlewares/upload.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  createComplaintSchema,
  updateStatusSchema,
  listComplaintsQuerySchema,
  myComplaintsQuerySchema,
} from "./complaints.validation.js";
import {
  createComplaint,
  listMyComplaints,
  listAllComplaints,
  getComplaint,
  updateComplaintStatus,
} from "./complaints.controller.js";

const router = Router();

router.use(authenticate);

// Citizen: submit (multipart, field "image" is the photo) and list own
router.post("/", authorize("CITIZEN"), upload.single("image"), validate(createComplaintSchema), asyncHandler(createComplaint));
router.get("/my", authorize("CITIZEN"), validateQuery(myComplaintsQuerySchema), asyncHandler(listMyComplaints));

// Admin / supervisor: all complaints with filters
router.get("/", authorize("ADMIN", "SUPERVISOR"), validateQuery(listComplaintsQuerySchema), asyncHandler(listAllComplaints));

// Any role, with ownership rules enforced in the service
router.get("/:id", validateIdParam, asyncHandler(getComplaint));

// Status change (citizens excluded)
router.patch(
  "/:id/status",
  authorize("ADMIN", "SUPERVISOR", "DRIVER"),
  validateIdParam,
  validate(updateStatusSchema),
  asyncHandler(updateComplaintStatus)
);

export default router;