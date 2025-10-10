import type { CriterioPesquisa } from "@/types/phones";
import { Loader2 } from "lucide-react";
import { ChatMsg } from "../_types/chat.types";
import { MessageBubble } from "./Message-bubble";
import { MessageResults } from "./Message-results";
import { PhoneCardSkeleton } from "./Phone-card-skeleton";

interface ChatMessageListProps {
  messages: ChatMsg[];
  isLoadingHistory: boolean;
  error: string | null;
  onToggleFavorite: (id: string, historicoId?: string) => void;
  isTogglingFavorite?: boolean;
}

// Função utilitária para formatar os critérios do usuário
function summarizeFilters(criterios: CriterioPesquisa[]): string {
  if (!criterios.length) return "Nenhum filtro selecionado";
  return criterios
    .map(
      (c) =>
        `${c.tipo.charAt(0).toUpperCase() + c.tipo.slice(1)}: ${c.descricao}`
    )
    .join(" • ");
}

/**
 * Componente de apresentação responsável exclusivamente por renderizar
 * a lista de mensagens do chat.
 */
export function ChatMessageList({
  messages,
  isLoadingHistory,
  error,
  isTogglingFavorite,
  onToggleFavorite,
}: ChatMessageListProps) {
  const isChatEmpty = messages.length === 0 && !isLoadingHistory;

  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-4">
      {isLoadingHistory && (
        <div className="flex justify-center my-4">
          <Loader2 className="h-6 w-6 animate-spin text-gray-500" />
        </div>
      )}

      {isChatEmpty && (
        <MessageBubble align="left" title="Moto Match AI">
          <p>
            Selecione os filtros abaixo e envie para encontrar o seu novo
            Motorola.
          </p>
        </MessageBubble>
      )}

      {messages.map((message) => {
        if (message.role === "user") {
          return (
            <MessageBubble
              key={message.id}
              align="right"
              title="Seus critérios"
            >
              <p className="text-sm font-semibold opacity-90">
                {summarizeFilters(message.criterios)}
              </p>
            </MessageBubble>
          );
        }

        switch (message.type) {
          case "loading":
            return (
              <MessageBubble
                key={message.id}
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
          case "cards":
            return (
              <MessageBubble
                key={message.id}
                align="left"
                title="Aqui estão minhas recomendações"
              >
                <MessageResults
                  items={message.items}
                  error={null}
                  isTogglingFavorite={isTogglingFavorite}
                  onToggleFavorite={onToggleFavorite}
                />
              </MessageBubble>
            );
          case "text":
            return (
              <MessageBubble
                key={message.id}
                align="left"
                title="Moto Match AI"
              >
                <p>{message.content}</p>
              </MessageBubble>
            );
          default:
            return null;
        }
      })}

      {error && (
        <MessageBubble align="left" title="Ocorreu um erro">
          <p className="text-sm text-destructive">{error}</p>
        </MessageBubble>
      )}
    </div>
  );
}
