"use client";

import { useCallback, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adicionarFavorito,
  listarFavoritos,
  removerFavorito,
} from "@/services/favorito.service";
import type { FavoriteItem } from "@/types/favoritos";

type ToggleFavoriteArgs = {
  idDispositivo: string;
  idHistorico?: string;
};

/**
 * Hook responsável por orquestrar as operações de favoritos
 * com o backend, mantendo um cache compartilhado via React Query.
 */
export function useFavoritePhones() {
  const queryClient = useQueryClient();

  const {
    data: favoritos = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["favoritos"],
    queryFn: listarFavoritos,
  });

  const favoriteIds = useMemo(() => {
    return new Set(favoritos.map((fav) => fav.dispositivo.id));
  }, [favoritos]);

  const adicionarFavoritoMutation = useMutation({
    mutationFn: adicionarFavorito,
    onSuccess: (novoFavorito) => {
      queryClient.setQueryData<FavoriteItem[]>(["favoritos"], (current) => {
        if (!current) return [novoFavorito];
        const exists = current.some(
          (fav) => fav.dispositivo.id === novoFavorito.dispositivo.id
        );
        if (exists) return current;
        return [novoFavorito, ...current];
      });
    },
  });

  const removerFavoritoMutation = useMutation({
    mutationFn: removerFavorito,
    onSuccess: (_, idDispositivo) => {
      queryClient.setQueryData<FavoriteItem[]>(["favoritos"], (current) => {
        if (!current) return current;
        return current.filter(
          (fav) => fav.dispositivo.id !== idDispositivo
        );
      });
    },
  });

  const toggleFavorite = useCallback(
    async ({ idDispositivo, idHistorico }: ToggleFavoriteArgs) => {
      const jaFavoritado = favoriteIds.has(idDispositivo);

      if (!jaFavoritado) {
        if (!idHistorico) {
          throw new Error(
            "Não foi possível identificar o histórico relacionado ao dispositivo."
          );
        }
        await adicionarFavoritoMutation.mutateAsync({
          idDispositivo,
          idHistorico,
        });
        return;
      }

      await removerFavoritoMutation.mutateAsync(idDispositivo);
    },
    [adicionarFavoritoMutation, favoriteIds, removerFavoritoMutation]
  );

  return {
    favoritos,
    favoriteIds,
    isLoading,
    isError,
    toggleFavorite,
    adicionarFavorito: adicionarFavoritoMutation.mutateAsync,
    removerFavorito: removerFavoritoMutation.mutateAsync,
    isMutating: adicionarFavoritoMutation.isPending || removerFavoritoMutation.isPending,
  };
}
