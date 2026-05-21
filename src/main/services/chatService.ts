import type { ChatMessage } from '@/types/chat'
import { db } from '../database'

// 新增消息
export function addMessage(message: ChatMessage): void {
  const stmt = db.prepare(`
    INSERT INTO chat_message(role,content)
    VALUES (?,?)
  `)
  stmt.run(message.role, message.content)
}

// 查询所有消息
export function getMessage(): ChatMessage[] {
  const stmt = db.prepare(`
    SELECT *
    FROM chat_message
    ORDER BY id DESC
  `)
  return stmt.all() as ChatMessage[]
}
