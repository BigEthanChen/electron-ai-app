import type { ChatMessage } from '@/types/chat'
import { db } from '../database'

/**
 * 更新消息内容
 */
export function updateMessage(
  id: number,
  content: string,
  status: 'generating' | 'finished'
): void {
  db.prepare(
    `
    UPDATE message
    SET
      content = ?,
      status = ?
    WHERE id = ?
  `
  ).run(content, status, id)
}

// 新增消息
export function addMessage(message: ChatMessage): number {
  const result = db
    .prepare(
      `
    INSERT INTO message(
    session_id,
    role,
    content,
    status
    )
    VALUES (?,?,?,?)
  `
    )
    .run(message.session_id, message.role, message.content, message.status || 'finished')
  return Number(result.lastInsertRowid)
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
