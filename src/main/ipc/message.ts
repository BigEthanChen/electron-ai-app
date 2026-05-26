import { ipcMain } from 'electron'
import { getMessagesBySession } from '../services/messageService'

export function registerMessageIpc(): void {
  ipcMain.handle('message:list', (_, sessionId: string) => {
    return getMessagesBySession(sessionId)
  })
}
