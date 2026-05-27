import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ChatMessage, ChatSession } from '@/types/chat'

export const useChatStore = defineStore('chat', () => {
  /**
   * 会话列表
   */
  const sessions = ref<ChatSession[]>([])

  /**
   * 当前会话消息
   */
  const messages = ref<ChatMessage[]>([])

  /**
   * 当前会话ID
   */
  const currentSessionId = ref('')

  /**
   * AI 是否生成中
   */
  const streaming = ref(false)

  /**
   * 加载会话列表
   */
  const loadSessions = async (): Promise<void> => {
    sessions.value = await window.electron.ipcRenderer.invoke('session:list')
    if (sessions.value.length > 0) {
      currentSessionId.value = sessions.value[0].id
      await loadMessages(currentSessionId.value)
    }
  }

  /**
   * 加载消息
   */
  const loadMessages = async (sessionId: string): Promise<void> => {
    messages.value = await window.electron.ipcRenderer.invoke('message:list', sessionId)
  }

  /**
   * 创建会话
   */
  const createSession = async (): Promise<void> => {
    // 当前会话为空时不做任何事
    if (currentSessionId.value && messages.value.length === 0) return
    // 已有空会话时直接切过去
    const emptySession = sessions.value.find((s) => s.title === '新聊天')
    if (emptySession) {
      currentSessionId.value = emptySession.id
      messages.value = []
      return
    }
    // 创建会话
    const session = await window.electron.ipcRenderer.invoke('session:create', '新聊天')
    // 插入左侧列表
    sessions.value.unshift(session)
    // 当前会话切换
    currentSessionId.value = session.id
    // 清空消息
    messages.value = []
  }

  /**
   * 切换会话
   */
  const selectSession = async (sessionId: string): Promise<void> => {
    currentSessionId.value = sessionId
    await loadMessages(sessionId)
  }

  /**
   * 删除会话
   */
  const deleteSession = async (sessionId: string): Promise<void> => {
    await window.electron.ipcRenderer.invoke('session:delete', sessionId)
    sessions.value = sessions.value.filter((item) => item.id !== sessionId)

    if (currentSessionId.value === sessionId) {
      if (sessions.value.length > 0) {
        currentSessionId.value = sessions.value[0].id
        await loadMessages(currentSessionId.value)
      } else {
        currentSessionId.value = ''
        messages.value = []
      }
    }
  }

  /**
   * 重命名会话
   */
  const renameSession = async (sessionId: string, title: string): Promise<void> => {
    await window.electron.ipcRenderer.invoke('session:rename', sessionId, title)

    const session = sessions.value.find((item) => item.id === sessionId)
    if (session) {
      session.title = title
    }
  }

  /**
   * 发送消息
   */
  const sendMessage = async (content: string): Promise<void> => {
    // 没会话先创建
    if (!currentSessionId.value) {
      const session = await window.electron.ipcRenderer.invoke('session:create', '新聊天')
      sessions.value.unshift(session)
      currentSessionId.value = session.id
    }

    streaming.value = true
    const userMessage: ChatMessage = {
      session_id: currentSessionId.value,
      role: 'user',
      content
    }

    messages.value.push(userMessage)
    messages.value.push({
      session_id: currentSessionId.value,
      role: 'assistant',
      content: ''
    })

    window.electron.ipcRenderer.send(
      'ai:stream',
      JSON.parse(JSON.stringify(messages.value)),
      userMessage
    )
  }

  /**
   * AI chunk buffer
   */
  const streamBuffer = ref('')
  let renderTimer: NodeJS.Timeout | null = null
  /**
   * AI 流式返回
   */
  const onStreamData = (_: unknown, chunk: string): void => {
    // chunk进入buffer
    streamBuffer.value += chunk

    // 已经有渲染任务
    if (renderTimer) return

    // 100ms批量渲染
    renderTimer = setTimeout(() => {
      const lastMessage = messages.value[messages.value.length - 1]
      if (lastMessage && lastMessage.role === 'assistant') {
        lastMessage.content += streamBuffer.value
      }
      // 清空buffer
      streamBuffer.value = ''
      renderTimer = null
    }, 100)
  }

  /**
   * AI结束
   */
  const onStreamEnd = (): void => {
    // 强制flush最后buffer
    if (streamBuffer.value) {
      const lastMessage = messages.value[messages.value.length - 1]
      if (lastMessage && lastMessage.role === 'assistant') {
        lastMessage.content += streamBuffer.value
      }
      // 清空buffer
      streamBuffer.value = ''
      streaming.value = false
    }
  }

  return {
    sessions,
    messages,
    currentSessionId,
    streaming,
    loadSessions,
    loadMessages,
    createSession,
    selectSession,
    deleteSession,
    renameSession,
    sendMessage,
    onStreamData,
    onStreamEnd
  }
})
