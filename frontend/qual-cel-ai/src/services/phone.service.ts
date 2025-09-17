import { backApi } from "@/lib/api";
import type {
  BackendDispositivo,
  PhoneItem,
  CriterioPesquisa,
} from "@/types/phones";
import { mapDispositivoToPhoneItem } from "./mappers/phone.mapper";

/**
 * Envia os critérios de pesquisa para o backend e retorna os resultados formatados.
 */
export async function pesquisarDispositivos(
  criterios: CriterioPesquisa[]
): Promise<PhoneItem[]> {
  const payload = {
    caracteristicas: criterios,
  };

  try {
    console.log("Enviando para o backend:", JSON.stringify(payload, null, 2));
    const response = await backApi.post<BackendDispositivo[]>(
      "/dispositivos/pesquisar",
      payload
    );

    if (!response.data) {
      return [];
    }

    return response.data.map(mapDispositivoToPhoneItem);
  } catch (error) {
    console.error("Erro em phone.service ao pesquisar dispositivos:", error);
    throw new Error("Não foi possível buscar os dispositivos.");
  }
}
