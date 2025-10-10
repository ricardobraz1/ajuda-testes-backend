"use client";

import { useState, useRef, UIEvent, useMemo, useCallback } from "react";
import type { ChatMsg } from "../_types/chat.types";
import { useDevice } from "@/hooks/useDevice";
import { useIdGenerator } from "../../../hooks/useIdGenerator";
import { useChatHistory } from "./useChatHistory";
import { useChatSearchMessages } from "./useChatSearchMessages";
import { useFavoritePhones } from "./useFavoritePhones";

export function useChatManager() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const generateId = useIdGenerator("msg");

  const {
    dispositivosPesquisa,
    loading: isSearching,
    error: deviceError,
    criterios,
  } = useDevice();

  const {
    favoritos,
    favoriteIds,
    toggleFavorite: toggleFavoriteMutation,
    isMutating: isUpdatingFavorite,
    isLoading: isLoadingFavorites,
  } = useFavoritePhones();

  const { isLoadingHistory, handleScrollToTop } = useChatHistory({
    setMessages,
    setError,
  });

  useChatSearchMessages({
    criterios,
    dispositivosPesquisa,
    isSearching,
    deviceError,
    generateId,
    setMessages,
    setError,
  });

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    if (event.currentTarget.scrollTop === 0) {
      handleScrollToTop(event.currentTarget);
    }
  };

  const favoriteDetailsMap = useMemo(() => {
    const map = new Map<string, (typeof favoritos)[number]>();
    favoritos.forEach((fav) => {
      map.set(fav.dispositivo.id, fav);
    });
    return map;
  }, [favoritos]);

  const messagesWithFavorites = useMemo(() => {
    return messages.map((msg) => {
      if (msg.role === "assistant" && msg.type === "cards") {
        return {
          ...msg,
          items: msg.items.map((item) => {
            const favoriteInfo = favoriteDetailsMap.get(item.id);
            const isFavorite = isLoadingFavorites
              ? item.isFavorite ?? false
              : favoriteIds.has(item.id);

            return {
              ...item,
              isFavorite,
              favoriteId: favoriteInfo?.idFavorito ?? item.favoriteId,
            };
          }),
        };
      }
      return msg;
    });
  }, [favoriteDetailsMap, favoriteIds, isLoadingFavorites, messages]);

  const handleToggleFavorite = useCallback(
    async (idDispositivo: string, idHistorico?: string) => {
      try {
        await toggleFavoriteMutation({
          idDispositivo,
          idHistorico,
        });
      } catch (err) {
        console.error("Erro ao atualizar favorito:", err);
        setError("Não foi possível atualizar os favoritos agora.");
      }
    },
    [setError, toggleFavoriteMutation]
  );

  return {
    messages: messagesWithFavorites,
    error, // Retorna o erro localmente gerenciado
    isLoadingHistory,
    isSearching,
    isUpdatingFavorite,
    handleScroll,
    scrollContainerRef,
    messagesEndRef,
    toggleFavorite: handleToggleFavorite,
  };
}
