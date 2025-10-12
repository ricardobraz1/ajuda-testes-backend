import { Router } from "express";
import authController from "../auth/auth.controller";
import { isAuth } from "../../middlewares/isAuth";
import validate from "../../middlewares/validate";
import { authLoginSchema, authSignUpSchema } from "./auth.schema";

const router = Router();

router.post("/signup", validate(authSignUpSchema), authController.signup);
router.post("/login", validate(authLoginSchema), authController.login);
router.post("/logout", isAuth, authController.logout);
router.get("/verify-email", authController.verifyEmail);
router.get("/me", isAuth, authController.me);
router.get("/google", authController.googleAuth);
router.get("/google/callback", authController.googleCallback);
router.get("/dev/get-refresh-token", authController.devGetRefreshToken);

export default router;
