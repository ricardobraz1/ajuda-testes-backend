"use client";

import { useQuery } from "@tanstack/react-query";
import { pesquisarDispositivos } from "@/services/phone.service";
import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from "react";
import type { PhoneItem, CriterioPesquisa } from "../../types/phones";

type DispositivosContextType = {
  dispositivos: PhoneItem[];
  isLoading: boolean;
  isError: boolean;
  criterios: CriterioPesquisa[];
  setCriterios: (c: CriterioPesquisa[]) => void;
  refetch: () => void;
};

const STORAGE_KEY = "criteriosDispositivos";

const DispositivosContext = createContext<DispositivosContextType>({
  dispositivos: [],
  isLoading: false,
  isError: false,
  criterios: [],
  setCriterios: () => {},
  refetch: () => {},
});

export function DispositivosProvider({ children }: { children: ReactNode }) {
  const [criterios, setCriterios] = useState<CriterioPesquisa[]>([]);

  // Hidrata depois do mount
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      setCriterios(JSON.parse(saved));
    }
  }, []);

  // Sempre que mudar, salva no sessionStorage
  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(criterios));
  }, [criterios]);

  const {
    data: dispositivos = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["listaDispositivos", criterios],
    queryFn: () => pesquisarDispositivos(criterios),
    enabled: criterios.length > 0,
  });

  return (
    <DispositivosContext.Provider
      value={{
        dispositivos,
        isLoading,
        isError,
        criterios,
        setCriterios,
        refetch,
      }}
    >
      {children}
    </DispositivosContext.Provider>
  );
}

export function useDispositivosContext() {
  return useContext(DispositivosContext);
}
