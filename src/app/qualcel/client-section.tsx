"use client";

import { useMemo, useState } from "react";
import { recommend, type FilterKey } from "@/lib/api";
import type { PhoneItem } from "@/types/phone";
import { QualCelConsole } from "@/components/qualcel-console";
import { QualCelResults } from "@/components/qualcel-results";
import { MessageBubble } from "@/components/message-bubble";
import { PhoneCardSkeleton } from "@/components/phone-card-skeleton";

type ChatMsg =
  | { id: string; role: "user"; text: string; filters: FilterKey[] }
  | { id: string; role: "assistant"; type: "loading" }
  | { id: string; role: "assistant"; type: "cards"; items: PhoneItem[] };

export function ClientSection() {
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loading, setLoading] = useState(false);

  const filterLabels: Record<FilterKey, string> = useMemo(
    () => ({
      good_camera: "Boa câmera",
      big_battery: "Bateria grande",
      performance: "Desempenho",
      nice_display: "Boa tela",
      has_5g: "5G",
      has_nfc: "NFC",
    }),
    []
  );

  function summarizeFilters(filters: FilterKey[]) {
    if (!filters.length) return "Sem filtros";
    return filters.map((f) => filterLabels[f]).join(" • ");
  }

  async function handleRecommend(query: string, filters: FilterKey[]) {
    const userMsg: ChatMsg = {
      id: crypto.randomUUID(),
      role: "user",
      text: query.trim(),
      filters,
    };

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: "loading-" + Date.now(), role: "assistant", type: "loading" },
    ]);
    setLoading(true);

    try {
      const items = await recommend(query, filters);
      setMessages((prev) => {
        const newMsgs = [...prev];
        const idx = newMsgs.findIndex(
          (m) => m.role === "assistant" && (m as any).type === "loading"
        );
        if (idx !== -1) {
          newMsgs[idx] = {
            id: crypto.randomUUID(),
            role: "assistant",
            type: "cards",
            items: items.slice(0, 3),
          };
        }
        return newMsgs;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto px-4">
      {/* Composer (usuário) */}
      <MessageBubble align="right">
        <QualCelConsole onSubmit={handleRecommend} />
      </MessageBubble>

      {/* Timeline */}
      <div className="space-y-4">
        {messages.map((m) => {
          if (m.role === "user") {
            return (
              <MessageBubble key={m.id} align="right">
                <div className="space-y-1">
                  {m.text && (
                    <p className="text-sm">{m.text}</p>
                  )}
                  <p className="text-xs opacity-80">{summarizeFilters(m.filters)}</p>
                </div>
              </MessageBubble>
            );
          }

          if (m.type === "loading") {
            return (
              <MessageBubble key={m.id} align="left">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <PhoneCardSkeleton />
                  <PhoneCardSkeleton />
                  <PhoneCardSkeleton />
                </div>
              </MessageBubble>
            );
          }

          return (
            <MessageBubble key={m.id} align="left">
              <QualCelResults loading={false} items={m.items} error={null} />
            </MessageBubble>
          );
        })}
      </div>
    </div>
  );
}
