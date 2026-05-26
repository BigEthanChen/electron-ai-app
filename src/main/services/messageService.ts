import type { ChatMessage } from '@/types/chat'
import { db } from '../database'

// 新增消息
export function saveMessage(message: ChatMessage): void {
  db.prepare(
    `
    INSERT INTO message(
    session_id,
    role,
    content
    )
    VALUES (?,?,?)
  `
  ).run(message.session_id, message.role, message.content)
}

// 获取会话消息
export function getMessagesBySession(sessionId: string): ChatMessage[] {
  return db
    .prepare(
      `
    SELECT *
    FROM message
    WHERE session_id = ?
    ORDER BY create_time ASC
    `
    )
    .all(sessionId) as ChatMessage[]
}

// 查询所有消息
export function getMessage(): ChatMessage[] {
  const stmt = db.prepare(`
    SELECT *
    FROM message
    ORDER BY id DESC
  `)
  return stmt.all() as ChatMessage[]
}
