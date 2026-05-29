import { BrowserWindow, ipcMain } from 'electron'
import { chatWithAIStream, generateTitle, stopAIStream } from '@main/services/aiService'
import { ChatMessage } from '@/types/chat'
import { addMessage, updateMessage } from '../services/messageService'
import { updateSessionTitle } from '../services/sessionService'
import { error } from 'console'

/**
 * 注册 AI 相关的 IPC 通信监听
 * 前端通过 ipcRenderer.send('ai:stream', message) 触发
 * 主进程每收到一个 AI 文本片段就实时推送给前端
 */
export function registerAIIpc(): void {
  // 监听前端发来的流式聊天请求
  ipcMain.on('ai:stream', async (event, messages: ChatMessage[], userMessage: ChatMessage) => {
    // 通过 event.sender 找到发起请求的窗口，用于回传数据
    const win = BrowserWindow.fromWebContents(event.sender)

    if (!win) return

    // 保存用户消息
    addMessage(userMessage)

    // 如果当前是新聊天,生成聊天标题
    if (messages.length <= 2) {
      const title = await generateTitle(userMessage.content)
      updateSessionTitle(userMessage.session_id!, title)
      // 更新标题
      win.webContents.send('session:title-updated', {
        sessionId: userMessage.session_id,
        title
      })
    }

    // 创建assistant message
    const assistantMessage = {
      session_id: userMessage.session_id,
      role: 'assistant' as const,
      content: '',
      status: 'generating' as const
    }

    // 插入数据库
    const assistantId = addMessage(assistantMessage)
    let aiContent = ''
    //持久化timer
    let saveTimer: NodeJS.Timeout | null = null

    /**
     * 批量保存
     */
    const scheduleSave = (status: 'generating' | 'finished'): void => {
      if (saveTimer) return

      // 500ms 批量保存
      saveTimer = setTimeout(() => {
        updateMessage(assistantId, aiContent, status)
        saveTimer = null
      }, 500)
    }

    try {
      // 调用 AI 流式接口，每收到一个文本片段就通过 IPC 推送给前端
      await chatWithAIStream(messages, (chunk: string) => {
        // 拼接完整内容
        aiContent += chunk
        // 调度持久化
        scheduleSave('generating')
        // 推送前端
        win.webContents.send('ai:stream-data', chunk)
      })

      // 清理timer
      if (saveTimer) {
        clearTimeout(saveTimer)
        saveTimer = null
      }

      // 最终保存
      updateMessage(assistantId, aiContent, 'finished')

      // 流式响应结束，通知前端
      win.webContents.send('ai:stream-end')
    } catch (error) {
      // 用户主动停止
      if (error instanceof Error && error.name === 'AbortError') {
        // 清理timer
        if (saveTimer) {
          clearTimeout(saveTimer)
          saveTimer = null
        }

        // 保存已生成内容
        updateMessage(assistantId, aiContent, 'finished')
      }

      win.webContents.send('ai:stream-end')
      return
    }
    console.log(error)
  })

  // 流终止
  ipcMain.handle('ai:stop', () => {
    stopAIStream()
    return true
  })
}
