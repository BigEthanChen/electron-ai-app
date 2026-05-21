import { BrowserWindow, ipcMain } from 'electron'
import { chatWithAIStream } from '@main/services/aiService'

/**
 * 注册 AI 相关的 IPC 通信监听
 * 前端通过 ipcRenderer.send('ai:stream', message) 触发
 * 主进程每收到一个 AI 文本片段就实时推送给前端
 */
export function registerAIIpc(): void {
  // 监听前端发来的流式聊天请求
  ipcMain.on('ai:stream', async (event, message: string) => {
    // 通过 event.sender 找到发起请求的窗口，用于回传数据
    const win = BrowserWindow.fromWebContents(event.sender)

    if (!win) return

    // 调用 AI 流式接口，每收到一个文本片段就通过 IPC 推送给前端
    await chatWithAIStream(message, (chunk: string) => {
      win.webContents.send('ai:stream-data', chunk)
    })

    // 流式响应结束，通知前端
    win.webContents.send('ai:stream-end')
  })
}
