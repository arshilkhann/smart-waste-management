
import { Router } from "express";

import { validate } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { authenticate } from "../../middlewares/authenticate.js";

import { loginSchema, registerSchema } from "./auth.validation.js";
import { register, login, me } from "./auth.controller.js";

const router = Router();

// Register
router.post("/register", validate(registerSchema), asyncHandler(register));

// Login
router.post("/login", validate(loginSchema), asyncHandler(login));

// Get logged-in user
router.get("/me", authenticate, asyncHandler(me));

export default router;
