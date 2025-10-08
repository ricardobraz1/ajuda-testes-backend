// src/types/historico.ts

import type { BackendDispositivo } from "./phones"; // Reutilizando seu tipo existente

export interface PaginationMeta {
  totalItems: number;
  currentPage: number;
  pageSize: number;
  totalPages: number;
}

export interface HistoricoResultado {
  idResultado: string;
  matchScore: number;
  dispositivo: BackendDispositivo; // Reutiliza o tipo que você já tem
}

export interface HistoricoItem {
  idHistorico: string;
  createdAt: string; // Vem como string no JSON
  criterios: {
    tipo: string;
    descricao: string;
  }[];
  resultados: HistoricoResultado[];
}

export interface GetHistoricoResponse {
  data: HistoricoItem[];
  meta: PaginationMeta;
}