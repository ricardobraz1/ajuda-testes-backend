export interface Message {
  id: number
  text: string
  sender: "user" | "bot"
}

export interface ChatBaseProps {
  messages: Message[]
  input: string
  onInputChange: (value: string) => void
  onSend: () => void
}