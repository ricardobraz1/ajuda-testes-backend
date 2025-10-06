//importacao de da instancia global do banco
import { Prisma } from "@prisma/client";
import prisma from "../../database/prismaSingleton";
import axios, { AxiosResponse } from "axios";

import {
  CreateDispositivoDTO,
  PesquisaDispositivoDTO,
  CriterioPesquisa,
  Part,
  Candidate,
  GenerateContentResponse,
} from "./dispositivo.types";

const allowedTypes = [
  "ram",
  "rom",
  "battery",
  "benchmark",
  "screen_size",
  "main_camera",
  "secondary_camera",
  "tertiary_camera",
  "front_camera",
  "refresh_rate",
  "processor",
];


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




export class GeminiService {
  static async extract(text: string): Promise<CriterioPesquisa[]> {
    const prompt = `
      Você é um extrator de critérios técnicos para celulares.  
      Sua única saída deve ser **um JSON válido**, nada além disso.

      Formato de saída:
      [
        { "tipo": "um dos tipos permitidos", "descricao": "valor convertido" }
      ]

      Tipos permitidos: ${allowedTypes.join(", ")}

      Instruções críticas:
      - Extraia **todas** as informações possíveis que o usuário mencionar, mesmo que sejam vagas, aproximadas ou em sinônimos.
      - Se o usuário falar sobre mais de uma característica (ex.: RAM, bateria, câmera, processador, tela), extraia todas em entradas separadas no JSON.
      - Se houver múltiplos detalhes sobre câmeras (principal, frontal, etc.), extraia em campos distintos.
      - Nunca descarte uma informação relevante. Se não tiver certeza absoluta de onde mapear, escolha o tipo mais próximo da lista.
      - Se o valor não estiver nos mapeamentos, normalize para o mais parecido. Exemplo: “tela gigante” → “6.8”.
      - Se o usuário citar nomes técnicos (ex.: processador Snapdragon), retorne exatamente o texto citado.
      - Só use os tipos da lista; se não encontrar correspondência, ignore a informação.  
      - Se nada for encontrado, retorne pelo menos uma caracteristica mais proxima do que o usuario pedir.

      Conversão de descrições vagas para valores (usar exatamente como abaixo):

      RAM:
        - "básica" → 4
        - "intermediária" → 6
        - "boa", "ótima" → 8
        - "excelente", "topo" → 12

      ROM:
        - "baixo" → 64
        - "intermediário" → 128
        - "grande espaço" → 256
        - "muito espaço", "máximo" → 512

      Bateria:
        - "uso leve", "bateria fraca" → 4000
        - "uso moderado", "bateria ok" → 4500
        - "boa bateria", "dura o dia todo" → 5000
        - "muita bateria", "dura mais de um dia" → 6000

      Benchmark:
        - "básico" → 400000
        - "intermediário" → 700000
        - "avançado" → 1000000
        - "topo de linha", "máximo desempenho" → 1500000

      Tela (screen_size):
        - "pequena" → 5.5
        - "média" → 6.0
        - "grande" → 6.5
        - "muito grande", "gigante" → 6.8

      Câmeras:
        - "fraca" → 8~12
        - "razoável" → 12~20
        - "boa" → 50
        - "top" → 64+

      Refresh Rate:
        - "normal" → 60
        - "boa" → 90
        - "ótima" → 120

      Processador:
        - Retorne o nome citado pelo usuário, sem alteração.

      Exemplo de comportamento:
      Usuário: "quero celular com 6GB RAM, tela gigante, bateria que dure o dia todo e câmera frontal boa"
      Saída:
      [
        { "tipo": "ram", "descricao": "6" },
        { "tipo": "screen_size", "descricao": "6.8" },
        { "tipo": "battery", "descricao": "5000" },
        { "tipo": "front_camera", "descricao": "50" }
      ]

      Texto do usuário: """${text}"""
      `;
    const URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`;

    const body = { contents: [{ parts: [{ text: prompt }] }] };

    const res: AxiosResponse<GenerateContentResponse> = await axios.post(
      URL,
      body,
      {
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
        },
      }
    );

    const raw = res.data.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const match = raw.match(/\[[\s\S]*\]/);
      parsed = match ? JSON.parse(match[0]) : [];
    }

    const clean = Array.isArray(parsed)
      ? parsed.filter(
          (item: any) =>
            item && typeof item === "object" && allowedTypes.includes(item.tipo)
        )
      : [];

    return clean;
  }
}
