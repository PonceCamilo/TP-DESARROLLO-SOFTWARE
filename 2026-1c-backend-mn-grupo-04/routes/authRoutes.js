import { Router } from "express";
import { AuthController } from "../controllers/authController.js";

const router = Router();
const authController = AuthController.instance();

router.post("/registro", authController.registrar);
router.post("/login", authController.login);

export default router;