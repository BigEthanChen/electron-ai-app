import { ipcMain } from 'electron'
import { chatWithAI } from '@main/services/aiService'

export function registerAIIpc(): void {
  ipcMain.handle('ai:chat', async (_, message: string) => {
    return await chatWithAI(message)
  })
}
