"use client";

import { useChatManager } from "../_hooks/useChatManager";
import { ChatMessageList } from "./ChatMessage";
import { Console } from "./Message-console";

/**
 * Componente contêiner principal para a seção de chat.
 * Ele orquestra a lógica (através do hook `useChatManager`) 
 */
export function ClientSection() {
  const {
    messages,
    error,
    isLoadingHistory,
    handleRecommend,
    handleScroll,
    scrollContainerRef,
    messagesEndRef,
  } = useChatManager();

  return (
    <div className="relative h-screen">
      {/* Área de Mensagens Rolável */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="absolute inset-0 overflow-y-auto pb-32"
      >
        <ChatMessageList
          messages={messages}
          isLoadingHistory={isLoadingHistory}
          error={error}
        />
        <div ref={messagesEndRef} />
      </div>
      <div className="absolute bottom-0 left-0 right-0">
        <div className="max-w-4xl mx-auto px-4 py-8 flex justify-center">
          <Console onSubmit={handleRecommend} />
        </div>
      </div>
    </div>
  );
}
