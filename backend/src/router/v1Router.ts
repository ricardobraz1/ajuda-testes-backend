import { Router } from "express";
import dispositivoRouter from "../resources/dispositivo/dispositivo.router";
import usuarioRouter from "../resources/user/user.router";
import authRouter from "../resources/auth/auth.router";

const router = Router();

router.use(
  "/dispositivos",
  // #swagger.tags = ['dispositivo']
  dispositivoRouter
);
router.use(
  "/usuarios",
  // #swagger.tags = ['usuario']
  usuarioRouter
);

router.use(
  "/auth",
  // #swagger.tags = ['auth']
  authRouter
);

export default router;
