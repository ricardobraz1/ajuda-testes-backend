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
    isErrorDetalhe, // MUDANÇA 1: Pegando o novo estado de erro do contexto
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

  // A lógica de loading combinado permanece a mesma
  const loading = isLoading || isLoadingPesquisa || isLoadingDetalhe;

  const getById = useCallback(
    (id: string): PhoneItem | undefined =>
      dispositivosPesquisa.find((d) => String(d.id) === String(id)) ||
      dispositivos.find((d) => String(d.id) === String(id)),
    [dispositivos, dispositivosPesquisa]
  );

  const refreshLista = useCallback(() => {
    if (!loading) refetchLista();
  }, [refetchLista, loading]);

  const refreshPesquisa = useCallback(() => {
    if (!loading) refetchPesquisa();
  }, [refetchPesquisa, loading]);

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
    // Em vez de retornar um booleano, retornamos uma string de erro ou nulo.
    error: isError
      ? "Ocorreu um erro ao carregar a lista de dispositivos."
      : null,
    errorDetalhe: isErrorDetalhe,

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
