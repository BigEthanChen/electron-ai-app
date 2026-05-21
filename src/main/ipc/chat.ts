import { ipcMain } from 'electron'
import { addMessage, getMessage } from '../services/chatService'

export function registerChatIpc(): void {
  // 保存消息
  ipcMain.handle('chat:add-message', (_, message) => {
    addMessage(message)
    return true
  })

  // 获取消息
  ipcMain.handle('chat:get-messages', () => {
    return getMessage()
  })
}
