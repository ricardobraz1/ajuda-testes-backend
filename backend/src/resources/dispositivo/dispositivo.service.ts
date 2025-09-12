import { PrismaClient } from "@prisma/client";
import { CreateDispositivoDTO } from "./dispositivo.types";

const prisma = new PrismaClient();


/** 
 * Retorna todos os dispositivos cadastrados, 
 * já trazendo as características relacionadas.
 */

export async function getAllDispositivos() {
  return await prisma.dispositivo.findMany({
    include: {
      caracteristicas: {
        include: {
          caracteristica: true,
        },
      },
    },
  });
}

export async function createDispositivo(dispositivo: CreateDispositivoDTO) {
  // 1. Checa se dispositivo já existe
  const existente = await prisma.dispositivo.findFirst({
    where: {
      fabricante: dispositivo.fabricante,
      modelo: dispositivo.modelo,
    },
  });
  if (existente) {
    throw new Error("Dispositivo já existe.");
  }

  // 2. Resolve todas as características (cria se não existir)
  const caracteristicas = [];
  for (const c of dispositivo.caracteristicas ?? []) {
    const caracteristica = await prisma.caracteristica.upsert({
      where: {
        tipo_descricao: {
          tipo: c.tipo,
          descricao: c.descricao,
        },
      },
      update: {},
      create: {
        tipo: c.tipo,
        descricao: c.descricao,
      },
    });
    caracteristicas.push({ idCaracteristica: caracteristica.idCaracteristica });
  }

  // 3. Cria o dispositivo com as relações
  return await prisma.dispositivo.create({
    data: {
      fabricante: dispositivo.fabricante,
      modelo: dispositivo.modelo,
      caracteristicas: {
        create: caracteristicas,
      },
    },
    include: {
      caracteristicas: {
        include: {
          caracteristica: true,
        },
      },
    },
  });
}


/** 
 * Busca um dispositivo específico pelo ID,
 * incluindo suas características.
 */

export async function getDispositivoById(id: string) {
  return await prisma.dispositivo.findUnique({
    where: { idDispositivo: id },
    include: {
      caracteristicas: {
        include: {
          caracteristica: true,
        },
      },
    },
  });
}


/** 
 * Atualiza os dados de um dispositivo existente.
 * Se vierem novas características → apaga todas as antigas e recria.
 */

export async function updateDispositivo(
  id: string,
  data: Partial<CreateDispositivoDTO>
) {
  return await prisma.dispositivo
    .update({
      where: { idDispositivo: id },
      data: {
        fabricante: data.fabricante,
        modelo: data.modelo,
        caracteristicas: data.caracteristicas
          ? {
              deleteMany: {},
              create: await Promise.all(
                data.caracteristicas.map(async (c) => {
                  const caracteristica = await prisma.caracteristica.upsert({
                    where: {
                      tipo_descricao: {
                        tipo: c.tipo,
                        descricao: c.descricao,
                      },
                    },
                    update: {},
                    create: {
                      tipo: c.tipo,
                      descricao: c.descricao,
                    },
                  });
                  return { idCaracteristica: caracteristica.idCaracteristica };
                })
              ),
            }
          : undefined,
      },
      include: {
        caracteristicas: {
          include: {
            caracteristica: true,
          },
        },
      },
    })
    .catch(() => null);
}

/** 
 * Remove um dispositivo pelo ID.
 * Retorna true se removeu, false se não encontrou.
 */

export async function deleteDispositivo(id: string): Promise<boolean> {
  try {
    await prisma.dispositivo.delete({
      where: { idDispositivo: id },
    });
    return true;
  } catch (err) {
    console.error("Erro ao deletar dispositivo:", err);
    return false;
  }
}
