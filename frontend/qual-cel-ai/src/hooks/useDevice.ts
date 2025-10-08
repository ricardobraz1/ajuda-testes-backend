// file: hooks/useDevice.ts
"use client";

import { useCallback } from "react";
import { useDispositivosContext } from "@/components/dispositivosProvider/dispositivosProvider";
import type { PhoneItem } from "@/types/phones";

export function useDevice() {
  const {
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
  } = useDispositivosContext();

  // agora inclui loading do detalhe
  const loading = isLoading || isLoadingPesquisa || isLoadingDetalhe;

  // Busca um dispositivo pelo ID (verifica ambas as listas)
  const getById = useCallback(
    (id: string): PhoneItem | undefined =>
      dispositivosPesquisa.find((d) => String(d.id) === String(id)) ||
      dispositivos.find((d) => String(d.id) === String(id)),
    [dispositivos, dispositivosPesquisa]
  );

  // Atualizações de lista/pesquisa com proteção contra chamadas simultâneas
  const refreshLista = useCallback(() => {
    if (!loading) refetchLista();
  }, [refetchLista, loading]);

  const refreshPesquisa = useCallback(() => {
    if (!loading) refetchPesquisa();
  }, [refetchPesquisa, loading]);

  // Helpers de CRUD (mantém semântica uniforme)
  const create = useCallback(
    async (payload: Omit<PhoneItem, "id">) => {
      return await criar(payload);
    },
    [criar]
  );

  const update = useCallback(
    async (id: string, payload: Omit<PhoneItem, "id">) => {
      return await atualizar(id, payload);
    },
    [atualizar]
  );

  const remove = useCallback(
    async (id: string) => {
      await excluir(id);
    },
    [excluir]
  );

  const fetchDetail = useCallback(
    async (id: string) => {
      return await obterDispositivoDetalhado(id);
    },
    [obterDispositivoDetalhado]
  );

  return {
    // Dados
    dispositivos,
    dispositivosPesquisa,
    criterios,
    dispositivoDetalhado,

    // Status
    loading,
    error: isError ? "Erro ao carregar dispositivos." : null,

    // Ações
    refreshLista,
    refreshPesquisa,
    getById,

    // CRUD
    create,
    update,
    remove,

    // Pesquisa e detalhe
    setCriterios,
    fetchDetail,
  };
}
