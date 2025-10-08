import { Router } from "express";
import validate from "../../middlewares/validate";

const router = Router();

router.post("/favoritos", validate(pesquisaSchema), favoritoController.pesquisa);

export default router;
