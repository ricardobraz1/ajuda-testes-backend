"use client";

/**
 * @component ClientSection
 * @description
 * Orquestra a interface de recomendação de celulares.
 * Gerencia o histórico da conversa e consome o contexto `useDevice`,
 * enquanto o componente `Console` cuida do input e do disparo da busca.
 */

import { useState, useEffect } from "react";
import { MessageBubble } from "./message-bubble";
import { PhoneCardSkeleton } from "./phone-card-skeleton";
import { Console } from "./message-console";
import { MessageResults } from "./message-results";
import { ChatMsg } from "../_types/chat.types";
import { useDevice } from "@/hooks/useDevice";
import { useIdGenerator } from "../_hooks/useIdGenerator";

export function ClientSection() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [error, setError] = useState<string | null>(null);
  const generateId = useIdGenerator("msg");

  const { dispositivosPesquisa, loading, error: deviceError, criterios } = useDevice();

  // Monta o resumo dos filtros
  function summarizeFilters() {
    if (!criterios?.length) return "Nenhum filtro selecionado";
    return criterios
      .map(
        (c) =>
          `${c.tipo.charAt(0).toUpperCase() + c.tipo.slice(1)}: ${c.descricao}`
      )
      .join(" • ");
  }

  // Observa mudanças nos critérios → adiciona mensagem de usuário
  useEffect(() => {
    if (!criterios?.length) return;

    setMessages((prev) => [
      ...prev,
      {
        id: generateId(),
        role: "user",
        criterios,
      },
      {
        id: generateId(),
        role: "assistant",
        type: "loading",
      },
    ]);
  }, [criterios, generateId]);

  // Atualiza mensagens quando dispositivos ou erro mudam
  useEffect(() => {
    if (loading) return;

    setMessages((prev) => {
      const newMsgs = [...prev];
      const idx = newMsgs.findIndex(
        (m) => m.role === "assistant" && m.type === "loading"
      );

      if (deviceError) {
        setError(deviceError);
        return newMsgs.filter(
          (m) => !(m.role === "assistant" && m.type === "loading")
        );
      }

      if (dispositivosPesquisa.length && idx !== -1) {
        newMsgs[idx] = {
          id: generateId(),
          role: "assistant",
          type: "cards",
          items: dispositivosPesquisa,
        };
      }

      return newMsgs;
    });
  }, [dispositivosPesquisa, loading, deviceError, generateId]);

  return (
    <div className="relative flex flex-col h-screen">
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

          {/* Histórico */}
          {messages.map((m) => {
            if (m.role === "user") {
              return (
                <MessageBubble key={m.id} align="right" title="Seus critérios">
                  <p className="text-sm font-semibold opacity-90">
                    {summarizeFilters()}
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

            return null;
          })}

          {error && (
            <MessageBubble align="left" title="Ocorreu um erro">
              <p className="text-sm text-destructive">{error}</p>
            </MessageBubble>
          )}
        </div>
      </div>

      {/* Console fixo inferior */}
      <div className="fixed bottom-0 left-0 right-0">
        <div className="max-w-4xl mx-auto px-4 py-8 flex justify-center">
          <Console />
        </div>
      </div>
    </div>
  );
}
