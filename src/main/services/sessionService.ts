import { randomUUID } from 'crypto'
import { db } from '../database'
import type { ChatSession } from '@/types/chat'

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
