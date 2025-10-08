import { Router } from "express";
import {
  usuarioCreateSchema,
  usuarioUpdateSchema,
  usuarioChangePWSchema,
} from "./user.schema";
import validate from "../../middlewares/validate";
import { canUpdateUser } from "../../middlewares/canUpdateUser";

import userController from "./user.controller";
import { isAdmin } from "../../middlewares/isAdmin";
import { isAuth } from "../../middlewares/isAuth";

const router = Router();

router.get("/", userController.index);
router.post("/", validate(usuarioCreateSchema), userController.create);
router.get("/:id", userController.read);
router.put(
  "/:id",
  isAuth,
  canUpdateUser,
  validate(usuarioUpdateSchema),
  userController.update
);
router.patch(
  "/:id",
  isAuth,
  canUpdateUser,
  validate(usuarioChangePWSchema),
  userController.changePassword
);
// Rota para o próprio usuário deletar sua conta
router.delete("/me", isAuth, userController.selfRemove);
router.delete("/:id", isAdmin, userController.remove);

export default router;
