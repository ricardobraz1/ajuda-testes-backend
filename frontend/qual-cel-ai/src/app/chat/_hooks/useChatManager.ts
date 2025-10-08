"use client";

import { useState, useEffect, useRef, UIEvent, useCallback } from "react";
import type { ChatMsg } from "../_types/chat.types";
import { useDevice } from "@/hooks/useDevice";
import { useIdGenerator } from "../_hooks/useIdGenerator";
import { getHistorico } from "@/services/historico.service";
import { mapDispositivoToPhoneItem } from "@/services/mappers/phone.mapper";

export function useChatManager() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const generateId = useIdGenerator("msg");

  const {
    dispositivosPesquisa,
    loading: isSearching,
    error: deviceError,
    criterios,
  } = useDevice();

  useEffect(() => {
    async function carregarHistoricoInicial() {
      setIsLoadingHistory(true);
      try {
        const response = await getHistorico(1, 10);
        if (response.data?.length) {
          const historicoMsgs = response.data
            .map((item) => {
              const userMsg: ChatMsg = {
                id: `${item.idHistorico}-user`,
                role: "user",
                criterios: item.criterios,
              };
              const assistantMsg: ChatMsg = {
                id: `${item.idHistorico}-assistant`,
                role: "assistant",
                type: "cards",
                items: item.resultados.map((r) =>
                  mapDispositivoToPhoneItem(r.dispositivo)
                ),
              };
              return [userMsg, assistantMsg];
            })
            .flat();
          setMessages(historicoMsgs);
          setCurrentPage(response.meta.currentPage);
          setTotalPages(response.meta.totalPages);
        }
      } catch (err) {
        console.error("Erro ao carregar histórico inicial:", err);
      } finally {
        setIsLoadingHistory(false);
      }
    }
    carregarHistoricoInicial();
  }, []);

  useEffect(() => {
    if (!criterios?.length || isLoadingHistory) return;

    const userMsg: ChatMsg = {
      id: generateId(),
      role: "user",
      criterios: criterios,
    };
    const loadingMsg: ChatMsg = {
      id: generateId(),
      role: "assistant",
      type: "loading",
    };
    setMessages((prev) => [...prev, userMsg, loadingMsg]);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [criterios, generateId]); // isLoadingHistory e desconsiderado por enquanto

  useEffect(() => {
    if (isSearching || isLoadingHistory) return;

    setMessages((prev) => {
      const loadingIndex = prev.findIndex(
        (m) => m.role === "assistant" && m.type === "loading"
      );
      if (loadingIndex === -1) return prev;

      const newMsgs = [...prev];
      if (deviceError) {
        newMsgs[loadingIndex] = {
          id: generateId(),
          role: "assistant",
          type: "text",
          content: "Ocorreu um erro ao buscar os dispositivos.",
        };
      } else if (dispositivosPesquisa.length > 0) {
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

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSearching, dispositivosPesquisa, deviceError, generateId]); // Ignoramos isLoadingHistory intencionalmente

  // Paginação do histórico
  const handleScrollToTop = useCallback(
    async (target: HTMLDivElement) => {
      if (isLoadingHistory || currentPage >= totalPages) return;
      setIsLoadingHistory(true);
      const nextPage = currentPage + 1;
      const { scrollHeight: oldScrollHeight } = target;
      try {
        const response = await getHistorico(nextPage, 10);
        if (response.data?.length) {
          const newHistoryMsgs = response.data
            .map((item) => {
              const userMsg: ChatMsg = {
                id: `${item.idHistorico}-user`,
                role: "user",
                criterios: item.criterios,
              };
              const assistantMsg: ChatMsg = {
                id: `${item.idHistorico}-assistant`,
                role: "assistant",
                type: "cards",
                items: item.resultados.map((r) =>
                  mapDispositivoToPhoneItem(r.dispositivo)
                ),
              };
              return [userMsg, assistantMsg];
            })
            .flat();

          setMessages((prev) => {
            const combined = [...newHistoryMsgs.reverse(), ...prev];
            const uniqueIds = new Set<string>();
            const uniqueMessages = combined.filter((msg) => {
              if (uniqueIds.has(msg.id)) return false;
              uniqueIds.add(msg.id);
              return true;
            });
            return uniqueMessages;
          });

          setCurrentPage(response.meta.currentPage);
          requestAnimationFrame(() => {
            target.scrollTop = target.scrollHeight - oldScrollHeight;
          });
        }
      } catch (err) {
        console.error("Erro ao carregar mais histórico:", err);
      } finally {
        setIsLoadingHistory(false);
      }
    },
    [isLoadingHistory, currentPage, totalPages]
  );

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    if (event.currentTarget.scrollTop === 0) {
      handleScrollToTop(event.currentTarget);
    }
  };

  useEffect(() => {
    if (!isLoadingHistory) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoadingHistory]);

  return {
    messages,
    error: deviceError,
    isLoadingHistory,
    isSearching,
    handleScroll,
    scrollContainerRef,
    messagesEndRef,
  };
}
