// src/services/historico.service.ts

import { backApi } from "./api";
import type { GetHistoricoResponse } from "@/types/historico"; // Criaremos este tipo a seguir

/**
 * Busca o histórico paginado do usuário logado.
 * Por enquanto, busca a primeira página com 10 itens.
 */
export async function getHistorico(): Promise<GetHistoricoResponse> {
  try {
    const response = await backApi.get<GetHistoricoResponse>("/historico", {
      params: {
        page: 1,
        pageSize: 10, // Pega os 10 históricos mais recentes
      },
      withCredentials: true, // Essencial para enviar o cookie de sessão
    });
    return response.data;
  } catch (error) {
    console.error("Erro em historico.service ao buscar histórico:", error);
    // Retorna um objeto vazio em caso de erro para não quebrar a UI
    return {
      data: [],
      meta: {
        totalItems: 0,
        currentPage: 1,
        pageSize: 10,
        totalPages: 0,
      },
    };
  }
}