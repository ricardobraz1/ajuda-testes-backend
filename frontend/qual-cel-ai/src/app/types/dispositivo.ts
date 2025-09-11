export interface CreateDispositivoDTO {
  fabricante: string;
  modelo: string;
}

export interface Dispositivo {
  idDispositivo: string;
  fabricante: string;
  modelo: string;
  createdAt: string;
  updatedAt: string;
}
