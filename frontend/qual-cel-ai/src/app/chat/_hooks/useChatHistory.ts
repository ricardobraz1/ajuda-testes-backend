"use client";

import { useCallback, useEffect, useState } from "react";
import { getHistorico } from "@/services/historico.service";
import { mapDispositivoToPhoneItem } from "@/services/mappers/phone.mapper";
import type { ChatMsg } from "../_types/chat.types";

type UseChatHistoryParams = {
  setMessages: React.Dispatch<React.SetStateAction<ChatMsg[]>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
};

/**
 * Separa a lógica de carregamento do histórico (inicial + paginação)
 * para manter o `useChatManager` mais enxuto.
 */
export function useChatHistory({ setMessages, setError }: UseChatHistoryParams) {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    async function loadInitialHistory() {
      setIsLoadingHistory(true);
      setError(null);
      try {
        const response = await getHistorico(1, 10);

        if (response.data?.length) {
          const historicoMsgs = response.data
            .map((item) => {
              const favoritosIds = new Set(
                (item.favoritos ?? []).map(
                  (fav) => fav.idDispositivo
                )
              );

              const userMsg: ChatMsg = {
                id: `${item.idHistorico}-user`,
                role: "user",
                criterios: item.criterios,
              };

              const assistantMsg: ChatMsg = {
                id: `${item.idHistorico}-assistant`,
                role: "assistant",
                type: "cards",
                items: item.resultados.map((r) => {
                  const phone = mapDispositivoToPhoneItem(r.dispositivo);
                  phone.historicoId = item.idHistorico;
                  phone.matchScore = r.matchScore;
                  if (favoritosIds.has(phone.id)) {
                    phone.isFavorite = true;
                  }
                  return phone;
                }),
              };
              return [userMsg, assistantMsg];
            })
            .flat();

          setMessages(historicoMsgs);
        }

        setCurrentPage(response.meta.currentPage);
        setTotalPages(response.meta.totalPages);
      } catch (err) {
        console.error("Erro ao carregar histórico inicial:", err);
        setError("Não foi possível carregar o histórico.");
      } finally {
        setIsLoadingHistory(false);
      }
    }

    loadInitialHistory();
  }, [setError, setMessages]);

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
              const favoritosIds = new Set(
                (item.favoritos ?? []).map(
                  (fav) => fav.idDispositivo
                )
              );

              const userMsg: ChatMsg = {
                id: `${item.idHistorico}-user`,
                role: "user",
                criterios: item.criterios,
              };

              const assistantMsg: ChatMsg = {
                id: `${item.idHistorico}-assistant`,
                role: "assistant",
                type: "cards",
                items: item.resultados.map((r) => {
                  const phone = mapDispositivoToPhoneItem(r.dispositivo);
                  phone.historicoId = item.idHistorico;
                  phone.matchScore = r.matchScore;
                  if (favoritosIds.has(phone.id)) {
                    phone.isFavorite = true;
                  }
                  return phone;
                }),
              };
              return [userMsg, assistantMsg];
            })
            .flat();

          setMessages((prev) => {
            const combined = [...newHistoryMsgs, ...prev];
            const uniqueIds = new Set<string>();

            return combined.filter((msg) => {
              if (uniqueIds.has(msg.id)) return false;
              uniqueIds.add(msg.id);
              return true;
            });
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
    [currentPage, isLoadingHistory, setError, setMessages, totalPages]
  );

  return {
    isLoadingHistory,
    handleScrollToTop,
  };
}
