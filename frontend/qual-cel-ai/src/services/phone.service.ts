import { backApi } from "./api";
import type {
  BackendDispositivo,
  PhoneItem,
  CriterioPesquisa,
} from "@/types/phones";
import {
  mapDispositivoToPhoneItem,
  mapPhoneItemToBackend,
} from "./mappers/phone.mapper";

/**
 * Envia os critérios de pesquisa para o backend e retorna os resultados formatados.
 */
export async function pesquisarDispositivos(
  criterios: CriterioPesquisa[]
): Promise<PhoneItem[]> {
  const payload = { caracteristicas: criterios };

  try {
    console.log("Enviando para o backend:", JSON.stringify(payload, null, 2));
    const response = await backApi.post<BackendDispositivo[]>(
      "/dispositivos/pesquisar",
      payload
    );

    console.log(
      "DADOS BRUTOS RECEBIDOS DO BACKEND:",
      JSON.stringify(response.data, null, 2)
    );

    if (!response.data) return [];

    return response.data.map(mapDispositivoToPhoneItem);
  } catch (error) {
    console.error("Erro em phone.service ao pesquisar dispositivos:", error);
    throw new Error("Não foi possível buscar os dispositivos.");
  }
}

/**
 * Lista todos os dispositivos.
 */
export async function listarDispositivos(): Promise<PhoneItem[]> {
  const { data } = await backApi.get<BackendDispositivo[]>("/dispositivos");
  return data.map(mapDispositivoToPhoneItem);
}

/**
 * Busca um dispositivo específico por ID.
 */
export async function obterDispositivo(id: string): Promise<PhoneItem> {
  const { data } = await backApi.get<BackendDispositivo>(`/dispositivos/${id}`);
  return mapDispositivoToPhoneItem(data);
}

export async function criarDispositivo(
  payload: Omit<PhoneItem, "id">
): Promise<PhoneItem> {
  const backendPayload = mapPhoneItemToBackend(payload);
  const { data } = await backApi.post<BackendDispositivo>(
    "/dispositivos",
    backendPayload
  );
  return mapDispositivoToPhoneItem(data);
}

export async function atualizarDispositivo(
  id: string,
  payload: Omit<PhoneItem, "id">
): Promise<PhoneItem> {
  const backendPayload = mapPhoneItemToBackend(payload);
  const { data } = await backApi.put<BackendDispositivo>(
    `/dispositivos/${id}`,
    backendPayload
  );
  return mapDispositivoToPhoneItem(data);
}

/**
 * Remove um dispositivo.
 */
export async function excluirDispositivo(id: string): Promise<void> {
  await backApi.delete(`/dispositivos/${id}`);
}
