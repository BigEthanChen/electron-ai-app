export interface ChatMessage {
  id?: number
  session_id?: string
  role: 'user' | 'assistant'
  content: string
  create_time?: string
  status?: 'generating' | 'finished'
}

export interface ChatSession {
  id: string
  title: string
  create_time?: string
}
