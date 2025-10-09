"use client";

import { useState, useEffect, useRef, UIEvent, useCallback } from "react";
import type { ChatMsg } from "../_types/chat.types";
import { useDevice } from "@/hooks/useDevice";
import { useIdGenerator } from "../_hooks/useIdGenerator";
import { getHistorico } from "@/services/historico.service";
import { mapDispositivoToPhoneItem } from "@/services/mappers/phone.mapper";

export function useChatManager() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [error, setError] = useState<string | null>(null);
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
      setError(null);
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
        setError("Não foi possível carregar o histórico.");
      } finally {
        setIsLoadingHistory(false);
      }
    }
    carregarHistoricoInicial();
  }, []);

  // Lógica de novas buscas
  useEffect(() => {
    // MUDANÇA 2: Removemos o bloqueio de 'isLoadingHistory'.
    // Uma nova busca pode ser iniciada a qualquer momento.
    if (!criterios?.length) return;

    setError(null); // Limpa erros de buscas anteriores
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
  }, [criterios, generateId]);

  useEffect(() => {
    if (isSearching) return; // Só roda quando a busca termina

    setMessages((prev) => {
      const loadingIndex = prev.findIndex(
        (m) => m.role === "assistant" && m.type === "loading"
      );
      if (loadingIndex === -1) return prev;

      const newMsgs = [...prev];
      // MUDANÇA 3: Usamos 'deviceError' para definir o erro local
      if (deviceError) {
        setError("Ocorreu um erro ao buscar os dispositivos.");
        // Remove a mensagem de loading em caso de erro
        return newMsgs.filter((_, index) => index !== loadingIndex);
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
  }, [isSearching, dispositivosPesquisa, deviceError, generateId]);

  // Paginação do histórico (permanece inalterada)
  const handleScrollToTop = useCallback(
    async (target: HTMLDivElement) => {
      if (isLoadingHistory || currentPage >= totalPages) return;
      setIsLoadingHistory(true);
      setError(null);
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
            const combined = [...newHistoryMsgs, ...prev];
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
        setError("Não foi possível carregar mais itens do histórico.");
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
      // messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoadingHistory]);

  return {
    messages,
    error, // Retorna o erro localmente gerenciado
    isLoadingHistory,
    isSearching,
    handleScroll,
    scrollContainerRef,
    messagesEndRef,
  };
}
