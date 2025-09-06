import { Dispositivo } from "@prisma/client";

export type CreateDispositivoDTO = Pick<Dispositivo, "tx_fabricante" | "tx_modelo">;
