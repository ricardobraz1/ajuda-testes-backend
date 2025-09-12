"use client"

import { useState, useCallback } from "react"
import ChatBase from "./ChatBase"
import { Message } from "@/app/types/chat";

export default function ChatContainer() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")

  const handleSend = useCallback(() => {
    const text = input.trim()
    if (!text) return

    const userMessage: Message = {
      id: Date.now(),
      text,
      sender: "user",
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: "Bem-vindo ao QualCelAI!",
          sender: "bot",
        },
      ])
    }, 600)
  }, [input])

  return (
    <ChatBase
      messages={messages}
      input={input}
      onInputChange={setInput}
      onSend={handleSend}
    />
  )
}
