// file: ClientSection.tsx
"use client";

import { useChatManager } from "../_hooks/useChatManager";
import { ChatMessageList } from "./ChatMessage";
import { Console } from "./Message-console";

export function ClientSection() {
  const {
    messages,
    error,
    isLoadingHistory,
    handleScroll,
    scrollContainerRef,
    messagesEndRef,
  } = useChatManager();

  return (
    <div className="relative h-screen">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="absolute inset-0 overflow-y-auto pb-32 pt-6 px-4" // Adicionei um padding geral
      >
        {/* Adicionado um max-width para consistência com o Console */}
        <div className="max-w-4xl mx-auto"> 
          <ChatMessageList
            messages={messages}
            isLoadingHistory={isLoadingHistory}
            error={error}
          />
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <div className="max-w-4xl mx-auto px-4 py-8 flex justify-center">
          {/* O Console agora é autônomo, sem props */}
          <Console />
        </div>
      </div>
    </div>
  );
}