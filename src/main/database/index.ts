import Database from 'better-sqlite3'
// import { app } from 'electron'
// import path from 'path'

// 数据库存储位置
// const dbPath = path.join(app.getPath('userData'), 'app.db')

// 创建数据库
// export const db: InstanceType<typeof Database> = new Database(dbPath)
// export const db: Database.Database = new Database(dbPath)

// 创建数据库
export const db: Database.Database = new Database('chat.db')

// 初始化表
db.exec(`
  CREATE TABLE IF NOT EXISTS message(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL,
    content TEXT NOT NULL,
    status TEXT DEFAULT 'finished',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

// 创建 sessions 表
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)
