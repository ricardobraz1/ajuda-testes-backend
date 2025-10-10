"use client";

import { useEffect } from "react";
import type { ChatMsg } from "../_types/chat.types";
import type { CriterioPesquisa, PhoneItem } from "@/types/phones";

type UseChatSearchMessagesParams = {
  criterios?: CriterioPesquisa[];
  dispositivosPesquisa: PhoneItem[];
  isSearching: boolean;
  deviceError?: string | null;
  generateId: () => string;
  setMessages: React.Dispatch<React.SetStateAction<ChatMsg[]>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
};

/**
 * Isola os efeitos que reagem às mudanças nos critérios de busca
 * e no resultado retornado pela API de dispositivos.
 */
export function useChatSearchMessages({
  criterios,
  dispositivosPesquisa,
  isSearching,
  deviceError,
  generateId,
  setMessages,
  setError,
}: UseChatSearchMessagesParams) {
  useEffect(() => {
    if (!criterios || criterios.length === 0) return;

    setError(null);

    const userMsg: ChatMsg = {
      id: generateId(),
      role: "user",
      criterios,
    };

    const loadingMsg: ChatMsg = {
      id: generateId(),
      role: "assistant",
      type: "loading",
    };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);
  }, [criterios, generateId, setError, setMessages]);

  useEffect(() => {
    if (isSearching) return;

    setMessages((prev) => {
      const loadingIndex = prev.findIndex(
        (m) => m.role === "assistant" && m.type === "loading"
      );
      if (loadingIndex === -1) return prev;

      const newMsgs = [...prev];

      if (deviceError) {
        setError("Ocorreu um erro ao buscar os dispositivos.");
        return newMsgs.filter((_, index) => index !== loadingIndex);
      }

      if (dispositivosPesquisa.length > 0) {
        newMsgs[loadingIndex] = {
          id: generateId(),
          role: "assistant",
          type: "cards",
          items: dispositivosPesquisa,
        };
      } else {
        newMsgs[loadingIndex] = {
          id: generateId(),
          role: "assistant",
          type: "text",
          content: "Não encontrei nenhum dispositivo com esses critérios.",
        };
      }

      return newMsgs;
    });
  }, [
    deviceError,
    dispositivosPesquisa,
    generateId,
    isSearching,
    setError,
    setMessages,
  ]);
}
