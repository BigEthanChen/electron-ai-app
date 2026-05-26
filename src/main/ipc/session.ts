import { ipcMain } from 'electron'
import { createSession, getSessions } from '../services/sessionService'

export function registerSessionIpc(): void {
  // 创建会话
  ipcMain.handle('session:create', (_, title: string) => {
    return createSession(title)
  })

  // 回去会话列表
  ipcMain.handle('session:list', () => {
    return getSessions()
  })
}
