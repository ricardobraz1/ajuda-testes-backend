// file: components/dispositivosProvider/dispositivosProvider.tsx
"use client";

import { createContext, useContext, ReactNode, useState, useEffect, useRef, useCallback } from "react";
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
  isLoadingDetalhe: boolean;
  isError: boolean;
  criterios: CriterioPesquisa[];
  dispositivoDetalhado: PhoneItem | null;
  setCriterios: (c: CriterioPesquisa[]) => void;
  refetchLista: () => void;
  refetchPesquisa: () => void;
  criar: (payload: Omit<PhoneItem, "id">) => Promise<PhoneItem>;
  atualizar: (id: string, payload: Omit<PhoneItem, "id">) => Promise<PhoneItem>;
  excluir: (id: string) => Promise<void>;
  obterDispositivoDetalhado: (id: string) => Promise<PhoneItem | null>;
};

const STORAGE_KEY = "criteriosDispositivos";
const DispositivosContext = createContext<DispositivosContextType>({} as DispositivosContextType);

export function DispositivosProvider({ children }: { children: ReactNode }) {
  const [criterios, setCriterios] = useState<CriterioPesquisa[]>([]);
  const [dispositivoDetalhado, setDispositivoDetalhado] = useState<PhoneItem | null>(null);
  const [isLoadingDetalhe, setIsLoadingDetalhe] = useState(false);
  const queryClient = useQueryClient();

  // referencia para evitar race conditions
  const lastRequestedIdRef = useRef<string | null>(null);

  // Carrega e salva critérios no sessionStorage (com try/catch)
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) setCriterios(JSON.parse(saved));
    } catch (err) {
      console.error("Falha ao recuperar critérios do sessionStorage:", err);
      setCriterios([]);
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(criterios));
    } catch (err) {
      console.error("Falha ao persistir critérios no sessionStorage:", err);
    }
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

  // Função para obter um dispositivo específico com proteção contra respostas antigas
  const obterDispositivoDetalhado = useCallback(async (id: string) => {
    lastRequestedIdRef.current = id;
    // limpa o detalhe atual para evitar mostrar item antigo enquanto carrega
    setDispositivoDetalhado(null);
    setIsLoadingDetalhe(true);

    try {
      const dispositivo = await obterDispositivo(id);
      // só aplica se for a última requisição solicitada
      if (lastRequestedIdRef.current === id) {
        setDispositivoDetalhado(dispositivo);
        return dispositivo;
      }
      // resposta desatualizada: ignora
      return null;
    } catch (err) {
      // se esta ainda for a última requisição, limpa o detalhe
      if (lastRequestedIdRef.current === id) {
        setDispositivoDetalhado(null);
      }
      throw err;
    } finally {
      if (lastRequestedIdRef.current === id) {
        setIsLoadingDetalhe(false);
      }
    }
  }, []);

  // Funções CRUD
  const criar = useCallback(async (payload: Omit<PhoneItem, "id">) => {
    const novo = await criarDispositivo(payload);
    queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
    return novo;
  }, [queryClient]);

  const atualizar = useCallback(async (id: string, payload: Omit<PhoneItem, "id">) => {
    const atualizado = await atualizarDispositivo(id, payload);
    queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
    // se atualmente estivermos mostrando esse detalhe, atualiza também
    setDispositivoDetalhado((current) => (current?.id === id ? atualizado : current));
    return atualizado;
  }, [queryClient]);

  const excluir = useCallback(async (id: string) => {
    await excluirDispositivo(id);
    queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
    setDispositivoDetalhado((current) => (current?.id === id ? null : current));
  }, [queryClient]);

  return (
    <DispositivosContext.Provider
      value={{
        dispositivos,
        dispositivosPesquisa,
        isLoading,
        isLoadingPesquisa,
        isLoadingDetalhe,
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
