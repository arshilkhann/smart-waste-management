import { Router } from "express";
import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { registerSchema } from "./auth.validation.js";
import { register } from "./auth.controller.js";

import { authenticate } from "../../middlewares/authenticate.js";
import { loginSchema, registerSchema } from "./auth.validation.js";
import { register, login, me } from "./auth.controller.js";

const router = Router();

router.post("/register", validate(registerSchema), asyncHandler(register));

router.post("/register", validate(registerSchema), asyncHandler(register));
router.post("/login", validate(loginSchema), asyncHandler(login));
router.get("/me", authenticate, asyncHandler(me));

export default router;