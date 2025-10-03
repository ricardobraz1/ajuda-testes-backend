/**
 * @component ClientSection
 * @description Componente principal e orquestrador da interface de recomendação de celulares.
 * É um componente stateful que gerencia todo o fluxo da conversa:
 * - Mantém o estado do histórico de mensagens (`messages`) e de erros (`error`).
 * - Lida com a submissão de filtros do usuário através da função `handleRecommend`.
 * - Renderiza condicionalmente os diferentes tipos de mensagem (usuário, carregamento, resultados, erro).
 * @returns {JSX.Element} A interface de chat completa, com a área de mensagens rolável e o console de busca fixo na parte inferior.
 */

"use client";

import { useState, useEffect } from "react";
import type { CriterioPesquisa } from "@/types/phones";
import { MessageBubble } from "./message-bubble";
import { PhoneCardSkeleton } from "./phone-card-skeleton";
import { Console } from "./message-console";
import { MessageResults } from "./message-results";
import { ChatMsg } from "../_types/chat.types";
import { useDispositivosContext } from "@/components/dispositivosProvider/dispositivosProvider";
import { useIdGenerator } from "../_hooks/useIdGenerator";

export function ClientSection() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { dispositivos, isLoading, isError, setCriterios } =
    useDispositivosContext();

  const generateId = useIdGenerator("msg");

  function summarizeFilters(criterios: CriterioPesquisa[]) {
    if (!criterios.length) return "Nenhum filtro selecionado";
    return criterios
      .map(
        (c) =>
          `${c.tipo.charAt(0).toUpperCase() + c.tipo.slice(1)}: ${c.descricao}`
      )
      .join(" • ");
  }

  function handleRecommend(newCriterios: CriterioPesquisa[]) {
    setError(null);
    setCriterios(newCriterios);

    const userMsg: ChatMsg = {
      id: generateId(),
      role: "user",
      criterios: newCriterios,
    };

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: generateId(), role: "assistant", type: "loading" },
    ]);
  }

  // Atualiza mensagens quando dispositivos ou erros mudam
  useEffect(() => {
    if (isLoading) return;

    setMessages((prev) => {
      const newMsgs = [...prev];
      const idx = newMsgs.findIndex(
        (m) => m.role === "assistant" && m.type === "loading"
      );

      if (isError) {
        setError("Ocorreu um erro ao buscar dispositivos.");
        return newMsgs.filter(
          (m) => !(m.role === "assistant" && m.type === "loading")
        );
      }

      if (dispositivos.length && idx !== -1) {
        newMsgs[idx] = {
          id: generateId(),
          role: "assistant",
          type: "cards",
          items: dispositivos,
        };
      }
      return newMsgs;
    });
  }, [dispositivos, isLoading, isError, generateId]);

  return (
    <div className="relative flex flex-col h-screen">
      {/* Area de Mensagens Rolavel */}
      <div className="flex-1 space-y-4 overflow-y-auto pb-28 pt-6">
        <div className="max-w-4xl w-full mx-auto px-4 space-y-4">
          {/* Mensagem inicial */}
          {messages.length === 0 && (
            <MessageBubble align="left" title="Moto Match AI">
              <p>
                Selecione os filtros abaixo e envie para encontrar o seu novo
                Motorola.
              </p>
            </MessageBubble>
          )}

          {/* Historico de conversa */}
          {messages.map((m) => {
            if (m.role === "user") {
              return (
                <MessageBubble key={m.id} align="right" title="Seus critérios">
                  <p className="text-sm font-semibold opacity-90">
                    {summarizeFilters(m.criterios)}
                  </p>
                </MessageBubble>
              );
            }
            if (m.type === "loading") {
              return (
                <MessageBubble
                  key={m.id}
                  align="left"
                  title="Moto Match AI está pensando..."
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <PhoneCardSkeleton />
                    <PhoneCardSkeleton />
                    <PhoneCardSkeleton />
                  </div>
                </MessageBubble>
              );
            }
            if (m.type === "cards") {
              return (
                <MessageBubble
                  key={m.id}
                  align="left"
                  title="Aqui estão minhas recomendações"
                >
                  <MessageResults items={m.items} error={null} />
                </MessageBubble>
              );
            }
          })}
          {error && (
            <MessageBubble align="left" title="Ocorreu um erro">
              <p className="text-sm text-destructive">{error}</p>
            </MessageBubble>
          )}
        </div>
      </div>

      {/* Console fixo na parte inferior */}
      <div className="fixed bottom-0 left-0 right-0 ">
        <div className="max-w-4xl mx-auto px-4 py-8 flex justify-center">
          <Console onSubmit={handleRecommend} />
        </div>
      </div>
    </div>
  );
}
