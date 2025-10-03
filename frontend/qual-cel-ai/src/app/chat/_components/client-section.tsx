"use client";

import { useState, useEffect, useRef } from "react";
import type { CriterioPesquisa } from "@/types/phones";
import { MessageBubble } from "./message-bubble";
import { PhoneCardSkeleton } from "./phone-card-skeleton";
import { Console } from "./message-console";
import { MessageResults } from "./message-results";
import { ChatMsg } from "../_types/chat.types";
import { useDispositivosContext } from "@/components/dispositivosProvider/dispositivosProvider";
import { useIdGenerator } from "../_hooks/useIdGenerator";
import { getHistorico } from "@/services/historico.service";
import { mapDispositivoToPhoneItem } from "@/services/mappers/phone.mapper";

export function ClientSection() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [historicoCarregado, setHistoricoCarregado] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { dispositivos, isLoading, isError, setCriterios } =
    useDispositivosContext();
  const generateId = useIdGenerator("msg");

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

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
    setMessages((prev) => {
      const newMsgs: ChatMsg[] = [
        ...prev,
        userMsg,
        { id: generateId(), role: "assistant", type: "loading" },
      ];
      const historicoToSave = newMsgs.slice(-6);
      sessionStorage.setItem("chatHistorico", JSON.stringify(historicoToSave));
      return newMsgs;
    });
  }

  useEffect(() => {
    async function carregarHistorico() {
      try {
        const saved = sessionStorage.getItem("chatHistorico");
        if (saved) {
          setMessages(JSON.parse(saved));
          return;
        }

        const response = await getHistorico();
        if (response.data?.length) {
          const historicoMsgs: ChatMsg[] = response.data
            .slice(-3)
            .map((item) => {
              const userMsg: ChatMsg = {
                id: generateId(),
                role: "user",
                criterios: item.criterios,
              };

              const assistantMsg: ChatMsg = {
                id: generateId(),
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
          sessionStorage.setItem(
            "chatHistorico",
            JSON.stringify(historicoMsgs)
          );
        }
      } catch (err) {
        console.error("Erro ao carregar histórico", err);
      } finally {
        setHistoricoCarregado(true);
      }
    }

    if (!historicoCarregado) {
      carregarHistorico();
    }
  }, [historicoCarregado, generateId]);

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
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-4">
          {messages.length === 0 && (
            <MessageBubble align="left" title="Moto Match AI">
              <p>
                Selecione os filtros abaixo e envie para encontrar o seu novo
                Motorola.
              </p>
            </MessageBubble>
          )}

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
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="w-full">
        <div className="max-w-4xl mx-auto px-4 py-8 flex justify-center">
          <Console onSubmit={handleRecommend} />
        </div>
      </div>
    </div>
  );
}
