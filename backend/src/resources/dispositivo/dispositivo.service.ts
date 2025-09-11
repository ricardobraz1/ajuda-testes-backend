import { PrismaClient, Dispositivo } from "@prisma/client";
import { CreateDispositivoDTO } from "./dispositivo.types";

const prisma = new PrismaClient();

export async function getAllDispositivos(): Promise<Dispositivo[]> {
  return await prisma.dispositivo.findMany();
}

export async function createDispositivo(
  dispositivo: CreateDispositivoDTO
): Promise<Dispositivo> {
  return await prisma.dispositivo.create({
    data: {
      fabricante: dispositivo.fabricante,
      modelo: dispositivo.modelo,
    },
  });
}

export async function getDispositivoById(
  id: string
): Promise<Dispositivo | null> {
  return await prisma.dispositivo.findUnique({
    where: { idDispositivo: id },
  });
}

export async function updateDispositivo(
  id: string,
  data: Partial<CreateDispositivoDTO>
): Promise<Dispositivo | null> {
  return await prisma.dispositivo
    .update({
      where: { idDispositivo: id },
      data,
    })
    .catch(() => null);
}

export async function deleteDispositivo(id: string): Promise<boolean> {
  try {
    await prisma.dispositivo.delete({
      where: { idDispositivo: id },
    });
    return true;
  } catch {
    return false;
  }
}
