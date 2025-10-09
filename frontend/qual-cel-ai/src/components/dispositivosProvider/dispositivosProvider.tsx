// file: components/dispositivosProvider/dispositivosProvider.tsx
"use client";

import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listarDispositivos,
  pesquisarDispositivos,
  criarDispositivo,
  atualizarDispositivo,
  excluirDispositivo,
} from "@/services/phone.service";
import { getDispositivoById } from "@/services/dispositivoDetalhes.service";
import { mapDispositivoToPhoneItem } from "@/services/mappers/phone.mapper";
import type { PhoneItem, CriterioPesquisa } from "@/types/phones";

type DispositivosContextType = {
  dispositivos: PhoneItem[];
  dispositivosPesquisa: PhoneItem[];
  isLoading: boolean;
  isLoadingPesquisa: boolean;
  isLoadingDetalhe: boolean;
  isError: boolean; // Erro da lista geral
  isErrorDetalhe: boolean; // MUDANÇA 1: Adicionado tipo para o erro de detalhe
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
const DispositivosContext = createContext<DispositivosContextType>(
  {} as DispositivosContextType
);

export function DispositivosProvider({ children }: { children: ReactNode }) {
  const [criterios, setCriterios] = useState<CriterioPesquisa[]>([]);
  const [dispositivoDetalhado, setDispositivoDetalhado] =
    useState<PhoneItem | null>(null);
  const [isLoadingDetalhe, setIsLoadingDetalhe] = useState(false);
  // MUDANÇA 2: Novo estado para gerenciar o erro da busca de detalhe
  const [isErrorDetalhe, setIsErrorDetalhe] = useState(false);
  const queryClient = useQueryClient();

  const lastRequestedIdRef = useRef<string | null>(null);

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

  const {
    data: dispositivos = [],
    isLoading,
    isError, // Este 'isError' pertence apenas à query da lista geral
    refetch: refetchLista,
  } = useQuery({
    queryKey: ["dispositivos"],
    queryFn: listarDispositivos,
  });

  const {
    data: dispositivosPesquisa = [],
    isLoading: isLoadingPesquisa,
    refetch: refetchPesquisa,
  } = useQuery({
    queryKey: ["dispositivosPesquisa", criterios],
    queryFn: () => pesquisarDispositivos(criterios),
    enabled: criterios.length > 0,
  });

  // MUDANÇA 3: A função agora gerencia o estado 'isErrorDetalhe'
  const obterDispositivoDetalhado = useCallback(async (id: string) => {
    lastRequestedIdRef.current = id;
    setDispositivoDetalhado(null);
    setIsLoadingDetalhe(true);
    setIsErrorDetalhe(false); // Reseta o estado de erro a cada nova busca

    try {
      const backendDispositivo = await getDispositivoById(id);
      const dispositivo = mapDispositivoToPhoneItem(backendDispositivo);

      if (lastRequestedIdRef.current === id) {
        setDispositivoDetalhado(dispositivo);
        return dispositivo;
      }
      return null;
    } catch (err) {
      if (lastRequestedIdRef.current === id) {
        setDispositivoDetalhado(null);
        setIsErrorDetalhe(true); // Ativa o erro específico de detalhe em caso de falha
      }
      throw err;
    } finally {
      if (lastRequestedIdRef.current === id) {
        setIsLoadingDetalhe(false);
      }
    }
  }, []);

  const criar = useCallback(
    async (payload: Omit<PhoneItem, "id">) => {
      const novo = await criarDispositivo(payload);
      queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
      return novo;
    },
    [queryClient]
  );

  const atualizar = useCallback(
    async (id: string, payload: Omit<PhoneItem, "id">) => {
      const atualizado = await atualizarDispositivo(id, payload);
      queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
      setDispositivoDetalhado((current) =>
        current?.id === id ? atualizado : current
      );
      return atualizado;
    },
    [queryClient]
  );

  const excluir = useCallback(
    async (id: string) => {
      await excluirDispositivo(id);
      queryClient.invalidateQueries({ queryKey: ["dispositivos"] });
      setDispositivoDetalhado((current) =>
        current?.id === id ? null : current
      );
    },
    [queryClient]
  );

  return (
    <DispositivosContext.Provider
      value={{
        dispositivos,
        dispositivosPesquisa,
        isLoading,
        isLoadingPesquisa,
        isLoadingDetalhe,
        isError,
        isErrorDetalhe, // MUDANÇA 4: Fornece o novo estado de erro para os componentes filhos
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
