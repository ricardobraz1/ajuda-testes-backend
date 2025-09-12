import { Router } from "express";
import dispositivoController from "./dispositivo.controller";
import schema, { pesquisaSchema } from "./dispositivo.shema";
import validate from "../../middlewares/validate";

const router = Router();

// Essa rota fica antes das rotas com id para evitar conflitos de matching
router.post(
  "/pesquisa",
  validate(pesquisaSchema),
  dispositivoController.pesquisa
);

// Dispositivo controller
router.get("/", dispositivoController.index);
router.post("/", validate(schema), dispositivoController.create);
router.get("/:id", dispositivoController.read);
router.put("/:id", validate(schema), dispositivoController.update);
router.delete("/:id", dispositivoController.remove);

export default router;
