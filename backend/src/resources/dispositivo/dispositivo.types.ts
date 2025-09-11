import { Dispositivo } from "@prisma/client";

export type CreateDispositivoDTO = Pick<Dispositivo, "fabricante" | "modelo">;
