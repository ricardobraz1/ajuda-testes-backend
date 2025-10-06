import { backApi } from "./api";
import type {
  BackendDispositivo,
  PhoneItem,
  CriterioPesquisa,
  Device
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

/**
 * Lista todos os dispositivos.
 */
export async function listarDispositivos(): Promise<Device[]> {
  const { data } = await backApi.get<Device[]>("/dispositivos");
  return data;
}

/**
 * Busca um dispositivo específico por ID.
 */
export async function obterDispositivo(id: string): Promise<Device> {
  const { data } = await backApi.get<Device>(`/dispositivos/${id}`);
  return data;
}

/**
 * Cria um novo dispositivo.
 */
export async function criarDispositivo(
  payload: Omit<Device, "id">
): Promise<Device> {
  const { data } = await backApi.post<Device>("/dispositivos", payload);
  return data;
}

/**
 * Atualiza um dispositivo existente.
 */
export async function atualizarDispositivo(
  id: string,
  payload: Omit<Device, "id">
): Promise<Device> {
  const { data } = await backApi.put<Device>(`/dispositivos/${id}`, payload);
  return data;
}

/**
 * Remove um dispositivo.
 */
export async function excluirDispositivo(id: string): Promise<void> {
  await backApi.delete(`/dispositivos/${id}`);
}