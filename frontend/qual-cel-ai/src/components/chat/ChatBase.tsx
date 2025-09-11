"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChatBaseProps } from "@/app/types/chat"


export default function ChatBase({
  messages,
  input,
  onInputChange,
  onSend,
}: ChatBaseProps) {
  return (
    <Card className="w-full max-w-lg h-[500px] flex flex-col shadow-md">
      <CardContent className="flex-1 overflow-y-auto space-y-2 p-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-2 rounded-lg max-w-xs ${
              msg.sender === "user"
                ? "bg-emerald-100 text-emerald-900 self-end ml-auto"
                : "bg-gray-100 text-gray-900 self-start mr-auto"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </CardContent>

      <div className="flex gap-2 p-3 border-t">
        <Input
          placeholder="Digite sua mensagem..."
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
        />
        <Button onClick={onSend}>Enviar</Button>
      </div>
    </Card>
  )
}
