import { Dispositivo } from "@prisma/client";

export type DispositivoComCaracteristicas = Dispositivo & {
  caracteristicas?: {
    caracteristica: {
      tipo: string;
      descricao: string;
    };
  }[];
};

export const mockDispositivos: DispositivoComCaracteristicas[] = [
  {
    idDispositivo: "a1b2c3",
    fabricante: "Samsung",
    modelo: "Galaxy S21",
    photos: null,
    createdAt: new Date("2023-01-01T10:00:00.000Z"),
    updatedAt: new Date("2023-01-01T10:00:00.000Z"),
    caracteristicas: [
      { caracteristica: { tipo: "ram", descricao: "8" } },
      { caracteristica: { tipo: "battery", descricao: "5000" } },
    ],
  },
  {
    idDispositivo: "d4e5f6",
    fabricante: "Apple",
    modelo: "iPhone 14",
    photos: null,
    createdAt: new Date("2023-01-02T10:00:00.000Z"),
    updatedAt: new Date("2023-01-02T10:00:00.000Z"),
    caracteristicas: [
      { caracteristica: { tipo: "ram", descricao: "6" } },
      { caracteristica: { tipo: "battery", descricao: "4000" } },
    ],
  },
];

export const newDispositivoMock: Omit<
  Dispositivo,
  "idDispositivo" | "createdAt" | "updatedAt"
> & {
  caracteristicas: { tipo: string; descricao: string }[];
} = {
  fabricante: "Motorola",
  modelo: "Edge 40",
  photos: null,
  caracteristicas: [
    { tipo: "ram", descricao: "8" },
    { tipo: "battery", descricao: "5000" },
  ],
};
