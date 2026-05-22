export interface ChatMessage {
  id?: number
  role: 'user' | 'assistant'
  content: string
  create_time?: string
}
