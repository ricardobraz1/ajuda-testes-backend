import { PrismaClient, Dispositivo } from "@prisma/client";
import { CreateDispositivoDTO } from "./dispositivo.types";

const prisma = new PrismaClient();

export async function getAllDispositivos(): Promise<Dispositivo[]> {
    return await prisma.dispositivo.findMany();
}

export async function createDispositivo(dispositivo: CreateDispositivoDTO): Promise<Dispositivo> {
    return await prisma.dispositivo.create({
        data: {
            tx_fabricante: dispositivo.tx_fabricante,
            tx_modelo: dispositivo.tx_modelo,
        },
    });
}

export async function getDispositivoById(id: string): Promise<Dispositivo | null> {
    return await prisma.dispositivo.findUnique({
        where: { id_dispositivo: id },
    });
}

export async function updateDispositivo(
    id: string,
    data: Partial<CreateDispositivoDTO>
): Promise<Dispositivo | null> {
    return await prisma.dispositivo
        .update({
            where: { id_dispositivo: id },
            data,
        })
        .catch(() => null);
}

export async function deleteDispositivo(id: string): Promise<boolean> {
    try {
        await prisma.dispositivo.delete({
            where: { id_dispositivo: id },
        });
        return true;
    } catch {
        return false;
    }
}
