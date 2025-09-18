/**
 * @component ClientSection
 * @description Componente orquestrador principal para a interface de recomendação de celulares. Ele gerencia o estado da
 * "conversa", tratando o envio de filtros do usuário, o estado de carregamento, a chamada à API e a exibição dos resultados ou erros.
 * A interação é renderizada como uma sequência de mensagens (`MessageBubble`), criando uma experiência de chat.
 * @returns {JSX.Element} A interface de chat completa para a busca e recomendação de celulares.
 */

"use client";

import { useState } from "react";
import { pesquisarDispositivos } from "@/services/phone.service";
import type { CriterioPesquisa } from "@/types/phones";
import { MessageBubble } from "./message-bubble";
import { PhoneCardSkeleton } from "./phone-card-skeleton";
import { ChatMsg } from "../types/chat.types";
import { QualCelConsole } from "./message-console";
import { QualCelResults } from "./message-results";

export function ClientSection() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [error, setError] = useState<string | null>(null);

  function summarizeFilters(criterios: CriterioPesquisa[]) {
    if (!criterios.length) return "Nenhum filtro selecionado";
    return criterios
      .map(
        (c) =>
          `${c.tipo.charAt(0).toUpperCase() + c.tipo.slice(1)}: ${c.descricao}`
      )
      .join(" • ");
  }

  async function handleRecommend(criterios: CriterioPesquisa[]) {
    setError(null);

    const userMsg: ChatMsg = {
      id: crypto.randomUUID(),
      role: "user",
      criterios: criterios,
    };

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: crypto.randomUUID(), role: "assistant", type: "loading" },
    ]);

    try {
      const items = await pesquisarDispositivos(criterios);
      setMessages((prev) => {
        const newMsgs = [...prev];
        const idx = newMsgs.findIndex(
          (m) => m.role === "assistant" && m.type === "loading"
        );
        if (idx !== -1) {
          newMsgs[idx] = {
            id: crypto.randomUUID(),
            role: "assistant",
            type: "cards",
            items: items,
          };
        }
        return newMsgs;
      });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Ocorreu um erro desconhecido.";
      setError(errorMessage);

      setMessages((prev) =>
        prev.filter((m) => !(m.role === "assistant" && m.type === "loading"))
      );
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <MessageBubble align="left" title="QualCel AI">
        <QualCelConsole onSubmit={handleRecommend} />
      </MessageBubble>

      <div className="space-y-4">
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
                title="QualCel AI está pensando..."
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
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
                <QualCelResults items={m.items} error={null} />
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
  );
}
