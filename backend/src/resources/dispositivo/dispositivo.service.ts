//importacao de da instancia global do banco
import { Prisma } from "@prisma/client";
import prisma from "../../database/prismaSingleton";

import {
  CreateDispositivoDTO,
  PesquisaDispositivoDTO,
} from "./dispositivo.types";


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
      modelo: dispositivo.modelo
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
      photos: dispositivo.photos as Prisma.InputJsonValue,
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
        photos: data.photos as Prisma.InputJsonValue,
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

export async function createManyDispositivos(
  dispositivos: CreateDispositivoDTO[]
) {
  if (!dispositivos?.length) return [];

  // 0. Checagem de duplicados no payload
  const seen = new Set<string>();
  for (const d of dispositivos) {
    const key = `${d.fabricante}||${d.modelo}`;
    if (seen.has(key)) {
      throw new Error(`Payload contém duplicado: ${d.fabricante} ${d.modelo}`);
    }
    seen.add(key);
  }

  // 1. Checa se já existem dispositivos iguais no banco
  const existentes = await prisma.dispositivo.findMany({
    where: {
      OR: dispositivos.map((d) => ({
        fabricante: d.fabricante,
        modelo: d.modelo,
      })),
    },
    select: { fabricante: true, modelo: true },
  });
  if (existentes.length) {
    const msg = existentes.map((e) => `${e.fabricante} ${e.modelo}`).join(", ");
    throw new Error(`Dispositivo já existe: ${msg}`);
  }

  // 2. Coleta características únicas do payload
  const allCaracteristicas = dispositivos.flatMap(
    (d) => d.caracteristicas ?? []
  );
  const mapCar = new Map<string, { tipo: string; descricao: string }>();
  for (const c of allCaracteristicas) {
    mapCar.set(`${c.tipo}||${c.descricao}`, c);
  }
  const uniqueCaracteristicas = Array.from(mapCar.values());

  // 3. Insere características em lote (skipDuplicates)
  if (uniqueCaracteristicas.length > 0) {
    await prisma.caracteristica.createMany({
      data: uniqueCaracteristicas.map((c) => ({
        tipo: c.tipo,
        descricao: c.descricao,
      })),
      skipDuplicates: true,
    });
  }

  // 4. Busca IDs das características
  const fetchedCaracteristicas = uniqueCaracteristicas.length
    ? await prisma.caracteristica.findMany({
        where: {
          OR: uniqueCaracteristicas.map((c) => ({
            tipo: c.tipo,
            descricao: c.descricao,
          })),
        },
        select: { idCaracteristica: true, tipo: true, descricao: true },
      })
    : [];

  const caracteristicaIdMap = new Map(
    fetchedCaracteristicas.map((c) => [
      `${c.tipo}||${c.descricao}`,
      c.idCaracteristica,
    ])
  );

  // 5. Cria dispositivos em lote
  await prisma.dispositivo.createMany({
    data: dispositivos.map((d) => ({
      fabricante: d.fabricante,
      modelo: d.modelo,
      photos: d.photos as Prisma.InputJsonValue,
    })),
  });

  // 6. Busca IDs dos dispositivos criados
  const createdDispositivos = await prisma.dispositivo.findMany({
    where: {
      OR: dispositivos.map((d) => ({
        fabricante: d.fabricante,
        modelo: d.modelo,
      })),
    },
    select: { idDispositivo: true, fabricante: true, modelo: true },
  });
  const dispositivoIdMap = new Map(
    createdDispositivos.map((d) => [
      `${d.fabricante}||${d.modelo}`,
      d.idDispositivo,
    ])
  );

  // 7. Monta registros da tabela de junção
  const linkRows: Array<{ idDispositivo: string; idCaracteristica: string }> =
    [];
  for (const d of dispositivos) {
    const idDisp = dispositivoIdMap.get(`${d.fabricante}||${d.modelo}`);
    for (const c of d.caracteristicas ?? []) {
      const idCar = caracteristicaIdMap.get(`${c.tipo}||${c.descricao}`);
      if (idDisp && idCar) {
        linkRows.push({ idDispositivo: idDisp, idCaracteristica: idCar });
      }
    }
  }

  // 8. Insere ligações em lote
  if (linkRows.length > 0) {
    await prisma.caracteristica_dispositivo.createMany({
      data: linkRows,
      skipDuplicates: true,
    });
  }

  // 9. Retorna os dispositivos com as características incluídas
  return prisma.dispositivo.findMany({
    where: {
      OR: dispositivos.map((d) => ({
        fabricante: d.fabricante,
        modelo: d.modelo,
      })),
    },
    include: {
      caracteristicas: {
        include: { caracteristica: true },
      },
    },
  });
}

// NOVA
// Função auxiliar para extrair números de strings
const parseValue = (descricao: string): number | null => {
  const numericPart = descricao.replace(/[^0-9.,]/g, "").replace(",", ".");
  if (numericPart) {
    return parseFloat(numericPart);
  }
  return null;
};

export async function findMatchingDispositivos(
  criterios: PesquisaDispositivoDTO["caracteristicas"]
) {
  if (!criterios || criterios.length === 0) {
    throw new Error("Critérios de pesquisa são obrigatórios.");
  }

  // Busca todos os dispositivos
  const allDispositivos = await getAllDispositivos();
  const scoredDispositivos: { dispositivo: any; score: number }[] = [];

  // Tipos que devem ser tratados numericamente
  const numericTypes = new Set([
    "screen_size",
    "ram",
    "rom",
    "battery",
    "benchmark",
    "main_camera",
    "secondary_camera",
    "tertiary_camera",
    "front_camera",
    "refresh_rate",
  ]);

  // Normaliza critérios: tipo, descrição, valor numérico
  const criteriosNormalizados = criterios.map((c) => ({
    tipo: c.tipo.toLowerCase(),
    descricao: c.descricao.toLowerCase(),
    valor: parseValue(c.descricao),
  }));

  for (const dispositivo of allDispositivos) {
    const caracteristicasMap = new Map(
      dispositivo.caracteristicas.map((c) => [
        c.caracteristica.tipo.toLowerCase(),
        c.caracteristica.descricao,
      ])
    );

    let score = 0;

    for (const criterio of criteriosNormalizados) {
      const caracteristicaDesc = caracteristicasMap.get(criterio.tipo);
      if (!caracteristicaDesc) continue;

      if (numericTypes.has(criterio.tipo)) {
        const valorDispositivo = parseValue(caracteristicaDesc);
        if (
          criterio.valor !== null &&
          valorDispositivo !== null &&
          valorDispositivo >= criterio.valor
        ) {
          score++;
        }
      } else {
        // Comparação textual exata
        if (caracteristicaDesc.toLowerCase() === criterio.descricao) {
          score++;
        }
      }
    }

    // Guarda dispositivo e score
    scoredDispositivos.push({ dispositivo, score });
  }

  // Ordena pelo score decrescente
  scoredDispositivos.sort((a, b) => b.score - a.score);

  // Retorna top 3, adicionando matchScore percentual
  return scoredDispositivos.slice(0, 3).map((s) => ({
    ...s.dispositivo,
    matchScore: (s.score / criteriosNormalizados.length) * 100, // percentual
  }));
}




// ANTIGA
// // Funcao auxiliar para extrair numeros de strings
// const parseValue = (descricao: string): number | null => {
//   const numericPart = descricao.replace(/[^0-9.,]/g, "").replace(",", ".");
//   if (numericPart) {
//     return parseFloat(numericPart);
//   }
//   return null;
// };

// export async function findMatchingDispositivos(
//   criterios: PesquisaDispositivoDTO["caracteristicas"]
// ) {
//   if (!criterios || criterios.length === 0) {
//     throw new Error("Critérios de pesquisa são obrigatórios.");
//   }

//   // Busca todos os dispositivos
//   const allDispositivos = await getAllDispositivos();
//   const scoredDispositivos = [];

//   const numericTypes = new Set([
//     "ram",
//     "rom",
//     "camera",
//     "benchmark",
//     "tela",
//     "bateria",
//   ]);

//   // Normaliza criterios/ filtros
//   const criteriosNormalizados = criterios.map((criterio) => ({
//     tipo: criterio.tipo.toLowerCase(),
//     descricao: criterio.descricao.toLowerCase(),
//     valor: parseValue(criterio.descricao),
//   }));

//   for (const dispositivo of allDispositivos) {
//     // Converte caracteristicas em um Map para busca
//     const caracteristicasMap = new Map(
//       dispositivo.caracteristicas.map((c) => [
//         c.caracteristica.tipo.toLowerCase(),
//         c.caracteristica.descricao,
//       ])
//     );

//     let score = 0;

//     for (const criterio of criteriosNormalizados) {
//       const caracteristicaDesc = caracteristicasMap.get(criterio.tipo);

//       if (!caracteristicaDesc) continue;

//       if (numericTypes.has(criterio.tipo)) {
//         const valorDispositivo = parseValue(caracteristicaDesc);
//         if (
//           criterio.valor !== null &&
//           valorDispositivo !== null &&
//           valorDispositivo >= criterio.valor
//         ) {
//           score++;
//         }
//       } else {
//         // Comparacao textual exata
//         if (caracteristicaDesc.toLowerCase() === criterio.descricao) {
//           score++;
//         }
//       }
//     }

//     // so entra se bateu todos os criterios
//     if (score === criteriosNormalizados.length) {
//       scoredDispositivos.push(dispositivo);
//     }
//   }

//   return scoredDispositivos.slice(0, 3);
// }