// Arquivo src/resources/dispositivo/dispositivo.router.ts
import { Router } from "express";
import dispositivoController from "./dispositivo.controller";
import schema from "./dispositivo.shema";
import validate from "../../middlewares/validate";

const router = Router();

// Dispositivo controller
router.get("/", dispositivoController.index);
router.post("/", validate(schema), dispositivoController.create);
router.get("/:id", dispositivoController.read);
router.put("/:id", validate(schema), dispositivoController.update);
router.delete("/:id", dispositivoController.remove);

export default router;
