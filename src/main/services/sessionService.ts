import { randomUUID } from 'crypto'
import { db } from '../database'
import type { ChatSession } from '@/types/chat'

// 创建新会话
export function createSession(title: string): ChatSession {
  const id = randomUUID()

  db.prepare(
    `
    INSERT INTO sessions (id, title)
    VALUES (?, ?)
    `
  ).run(id, title)

  return {
    id,
    title
  }
}

// 获取所有会话
export function getSessions(): ChatSession[] {
  return db
    .prepare(
      `
    SELECT *
    FROM sessions
    ORDER BY create_time DESC
   `
    )
    .all() as ChatSession[]
}

// 更新会话标题
export function updateSessionTitle(sessionId: string, title: string): void {
  db.prepare(
    `
    UPDATE sessions
    SET title = ?
    WHERE id = ?
  `
  ).run(title, sessionId)
}

// 删除会话
export function deleteSession(sessionId: string): void {
  // 删除会话
  db.prepare(
    `
    DELETE FROM sessions
    WHERE id = ?
  `
  ).run(sessionId)

  // 删除消息
  db.prepare(
    `
    DELETE FROM message
    WHERE session_id = ?
  `
  ).run(sessionId)
}
