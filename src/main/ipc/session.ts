import { ipcMain } from 'electron'
import {
  createSession,
  getSessions,
  deleteSession,
  updateSessionTitle
} from '../services/sessionService'

export function registerSessionIpc(): void {
  // 创建会话
  ipcMain.handle('session:create', (_, title: string) => {
    return createSession(title)
  })

  // 回去会话列表
  ipcMain.handle('session:list', () => {
    return getSessions()
  })

  // 删除会话
  ipcMain.handle('session:delete', (_, sessionId: string) => {
    deleteSession(sessionId)
    return true
  })

  // 重命名会话
  ipcMain.handle('session:rename', (_, sessionId: string, title: string) => {
    updateSessionTitle(sessionId, title)
    return true
  })
}
