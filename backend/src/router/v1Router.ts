import { Router } from "express";
import dispositivoRouter from "../resources/dispositivo/dispositivo.router";


const router = Router();

router.use("/dispositivos",
// #swagger.tags = ['dispositivo']
dispositivoRouter);


export default router;
