import { Dispositivo } from "@prisma/client";

export type CreateDispositivoDTO = Pick<
  Dispositivo,
  "fabricante" | "modelo" | "photos"
> & {
  caracteristicas?: {
    tipo: string;
    descricao: string;
  }[];
};

export type PesquisaDispositivoDTO = {
  caracteristicas: {
    tipo: string;
    descricao: string;
  }[];
};

export interface CriterioPesquisa {
  tipo: string;
  descricao: string;
}

export interface Part {
  text: string;
}
export interface Candidate {
  content: { parts: Part[] };
}
export interface GenerateContentResponse {
  candidates?: Candidate[];
}



