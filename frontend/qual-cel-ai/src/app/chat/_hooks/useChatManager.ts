"use client";

import { useState, useRef, UIEvent, useMemo } from "react";
import type { ChatMsg } from "../_types/chat.types";
import { useDevice } from "@/hooks/useDevice";
import { useIdGenerator } from "../_hooks/useIdGenerator";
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

  const { favoriteIds, toggleFavorite } = useFavoritePhones();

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

  const messagesWithFavorites = useMemo(() => {
    return messages.map((msg) => {
      if (msg.role === "assistant" && msg.type === "cards") {
        return {
          ...msg,
          items: msg.items.map((item) => ({
            ...item,
            isFavorite: favoriteIds.has(item.id),
          })),
        };
      }
      return msg;
    });
  }, [favoriteIds, messages]);

  return {
    messages: messagesWithFavorites,
    error, // Retorna o erro localmente gerenciado
    isLoadingHistory,
    isSearching,
    handleScroll,
    scrollContainerRef,
    messagesEndRef,
    toggleFavorite,
  };
}
