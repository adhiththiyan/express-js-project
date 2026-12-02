import express from "express";
import { register, login } from "../controller/authController.js";
import { validate } from "../middleware/validate.js";
import { registerSchema, loginSchema } from "../validators/auth.schemas.js";

const router = express.Router();

router.post("/login", validate({ body: loginSchema }), login);

router.post("/register", validate({ body: registerSchema }), register);

export default router;
