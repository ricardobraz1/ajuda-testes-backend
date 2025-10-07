"use client";

import { createContext, useContext, ReactNode, useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listarDispositivos,
  pesquisarDispositivos,
  criarDispositivo,
  atualizarDispositivo,
  excluirDispositivo,
  obterDispositivo,
} from "@/services/phone.service";
import type { PhoneItem, CriterioPesquisa } from "@/types/phones";

type DispositivosContextType = {
  dispositivos: PhoneItem[];
  dispositivosPesquisa: PhoneItem[];
  isLoading: boolean;
  isLoadingPesquisa: boolean;
  isError: boolean;
  criterios: CriterioPesquisa[];
  dispositivoDetalhado: PhoneItem | null;
  setCriterios: (c: CriterioPesquisa[]) => void;
  refetchLista: () => void;
  refetchPesquisa: () => void;
  criar: (payload: Omit<PhoneItem, "id">) => Promise<PhoneItem>;
  atualizar: (id: string, payload: Omit<PhoneItem, "id">) => Promise<PhoneItem>;
  excluir: (id: string) => Promise<void>;
  obterDispositivoDetalhado: (id: string) => Promise<void>;
};

const STORAGE_KEY = "criteriosDispositivos";
const DispositivosContext = createContext<DispositivosContextType>({} as DispositivosContextType);

export function DispositivosProvider({ children }: { children: ReactNode }) {
  const [criterios, setCriterios] = useState<CriterioPesquisa[]>([]);
  const [dispositivoDetalhado, setDispositivoDetalhado] = useState<PhoneItem | null>(null); 
  const queryClient = useQueryClient();

  // Carrega e salva critérios no sessionStorage
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) setCriterios(JSON.parse(saved));
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(criterios));
  }, [criterios]);

  // Query base - Lista todos os dispositivos
  const { data: dispositivos = [], isLoading, isError, refetch: refetchLista } = useQuery({
    queryKey: ["dispositivos"],
    queryFn: listarDispositivos,
  });

  // Query de pesquisa - Ativa só se houver critérios
  const { data: dispositivosPesquisa = [], isLoading: isLoadingPesquisa, refetch: refetchPesquisa } = useQuery({
    queryKey: ["dispositivosPesquisa", criterios],
    queryFn: () => pesquisarDispositivos(criterios),
    enabled: criterios.length > 0,
  });

  // Função para obter um dispositivo específico
  const obterDispositivoDetalhado = async (id: string) => {
    const dispositivo = await obterDispositivo(id);
    setDispositivoDetalhado(dispositivo);
  };

  // Funções CRUD
  const criar = async (payload: Omit<PhoneItem, "id">) => {
    const novo = await criarDispositivo(payload);
    queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
    return novo;
  };

  const atualizar = async (id: string, payload: Omit<PhoneItem, "id">) => {
    const atualizado = await atualizarDispositivo(id, payload);
    queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
    return atualizado;
  };

  const excluir = async (id: string) => {
    await excluirDispositivo(id);
    queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
  };

  return (
    <DispositivosContext.Provider
      value={{
        dispositivos,
        dispositivosPesquisa,
        isLoading,
        isLoadingPesquisa,
        isError,
        criterios,
        dispositivoDetalhado,
        setCriterios,
        refetchLista,
        refetchPesquisa,
        criar,
        atualizar,
        excluir,
        obterDispositivoDetalhado,
      }}
    >
      {children}
    </DispositivosContext.Provider>
  );
}

export function useDispositivosContext() {
  return useContext(DispositivosContext);
}
