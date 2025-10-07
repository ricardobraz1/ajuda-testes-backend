import { useState, useEffect, useRef, UIEvent, useCallback } from "react";
import type { ChatMsg } from "../_types/chat.types";
import type { CriterioPesquisa } from "@/types/phones";
import { useDispositivosContext } from "@/components/dispositivosProvider/dispositivosProvider";
import { useIdGenerator } from "../_hooks/useIdGenerator";
import { getHistorico } from "@/services/historico.service";
import { mapDispositivoToPhoneItem } from "@/services/mappers/phone.mapper";

/**
 * Hook customizado para gerenciar toda a lógica e estado do chat.
 *
 * Este hook é responsável por:
 * - Gerenciar o estado das mensagens (`messages`).
 * - Carregar o histórico inicial de mensagens.
 * - Implementar a paginação ao rolar para o topo.
 * - Lidar com o envio de novas pesquisas (`handleRecommend`).
 * - Processar as respostas da busca de dispositivos, atualizando as mensagens.
 * - Gerenciar estados de erro e carregamento.
 */
export function useChatManager() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Estado para controle da paginação do histórico
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Referências para o controle do scroll
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Contexto para busca de novos dispositivos
  const {
    dispositivos,
    isLoading: isSearching,
    isError,
    setCriterios,
  } = useDispositivosContext();
  const generateId = useIdGenerator("msg");

  // Efeito para carregar o histórico inicial de mensagens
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
        setError("Não foi possível carregar o histórico.");
      } finally {
        setIsLoadingHistory(false);
      }
    }
    carregarHistoricoInicial();
  }, []); // Dependência vazia para rodar apenas uma vez

  // Efeito para rolar para o final quando novas mensagens chegam
  useEffect(() => {
    if (!isLoadingHistory) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoadingHistory]);

  // Efeito para lidar com o resultado da busca de dispositivos
  useEffect(() => {
    // Retorna cedo se não houve uma busca ativa
    if (!isSearching && !isError && dispositivos.length === 0) {
      return;
    }

    // Procede apenas quando a busca termina (isSearching se torna false)
    if (!isSearching) {
      setMessages((prevMessages) => {
        const newMsgs = [...prevMessages];
        const loadingIndex = newMsgs.findIndex(
          (m) => m.role === "assistant" && m.type === "loading"
        );

        if (loadingIndex === -1) return prevMessages; // Nenhuma mensagem de loading para substituir

        if (isError) {
          setError("Ocorreu um erro ao buscar dispositivos.");
          return newMsgs.filter((_, index) => index !== loadingIndex);
        }

        if (dispositivos.length > 0) {
          newMsgs[loadingIndex] = {
            id: generateId(),
            role: "assistant",
            type: "cards",
            items: dispositivos,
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
    }
  }, [isSearching, isError, dispositivos, generateId]);

  // Carrega mais mensagens ao rolar para o topo
  const handleScrollToTop = useCallback(
    async (target: HTMLDivElement) => {
      // Previne múltiplas chamadas enquanto uma já está em andamento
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
          //refinar isso aqui depois,  ta meio gambiarrado kkk
          setMessages((prev) => {
            //Combina as mensagens antigas com as novas
            const combined = [...newHistoryMsgs.reverse(), ...prev];
            const uniqueIds = new Set<string>();

            //Filtra o array combinado, mantendo apenas mensagens com ID único
            const uniqueMessages = combined.filter((msg) => {
              if (uniqueIds.has(msg.id)) {
                return false;
              }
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

  // Função para adicionar uma nova pesquisa ao chat
  const handleRecommend = useCallback(
    (newCriterios: CriterioPesquisa[]) => {
      setError(null);
      setCriterios(newCriterios); // Dispara a busca no DispositivosContext

      const userMsg: ChatMsg = {
        id: generateId(),
        role: "user",
        criterios: newCriterios,
      };
      const loadingMsg: ChatMsg = {
        id: generateId(),
        role: "assistant",
        type: "loading",
      };

      setMessages((prev) => [...prev, userMsg, loadingMsg]);
    },
    [generateId, setCriterios]
  );

  return {
    messages,
    error,
    isLoadingHistory,
    isSearching,
    handleRecommend,
    handleScroll,
    scrollContainerRef,
    messagesEndRef,
  };
}
