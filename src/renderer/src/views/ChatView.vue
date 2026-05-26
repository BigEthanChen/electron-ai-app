<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

import ChatInput from '@renderer/components/chat/ChatInput.vue'
import ChatList from '@renderer/components/chat/ChatList.vue'
import SessionSidebar from '@renderer/components/session/SessionSidebar.vue'
import type { ChatMessage, ChatSession } from '@/types/chat'

/**
 * 当前会话的消息
 */
const messages = ref<ChatMessage[]>([])

/**
 * 左侧所有会话
 */
const sessions = ref<ChatSession[]>([])

/**
 * 当前选中的会话ID
 */
const currentSessionId = ref('')

/**
 * 加载会话列表
 */
const loadSessions = async (): Promise<void> => {
  sessions.value = await window.electron.ipcRenderer.invoke('session:list')

  // 默认选中第一个会话
  if (sessions.value?.length > 0) {
    currentSessionId.value = sessions.value[0].id
    await loadMessages(currentSessionId.value)
  }
}

/**
 * 加载某个会话的聊天记录
 */
const loadMessages = async (sessionId: string): Promise<void> => {
  messages.value = await window.electron.ipcRenderer.invoke('message:list', sessionId)
}

/**
 * 创建新会话
 */
const createNewSession = async (): Promise<void> => {
  // 当前会话为空时不做任何事
  if (currentSessionId.value && messages.value.length === 0) return

  // 已有空会话时直接切过去
  const emptySession = sessions.value.find((s) => s.title === '新聊天')
  if (emptySession) {
    currentSessionId.value = emptySession.id
    messages.value = []
    return
  }

  const session = await window.electron.ipcRenderer.invoke('session:create', '新聊天')

  // 插入左侧列表
  sessions.value.unshift(session)

  // 当前会话切换
  currentSessionId.value = session.id

  // 清空消息
  messages.value = []
}

/**
 * 发送消息
 */
const handleSend = async (message: string): Promise<void> => {
  // 没会话先创建
  if (!currentSessionId.value) {
    const session = await window.electron.ipcRenderer.invoke('session:create', '新聊天')
    sessions.value.unshift(session)
    currentSessionId.value = session.id
  }

  // 用户消息
  const userMessage: ChatMessage = {
    session_id: currentSessionId.value,
    role: 'user',
    content: message
  }
  messages.value.push(userMessage)

  // AI占位消息（用于流式UI）
  messages.value.push({ session_id: currentSessionId.value, role: 'assistant', content: '' })

  window.electron.ipcRenderer.send(
    'ai:stream',
    JSON.parse(JSON.stringify(messages.value)),
    userMessage
  )
}

/**
 * AI 流式返回
 */
const onStreamData = (_: unknown, chunk: string): void => {
  const lastMessage = messages.value[messages.value.length - 1]

  // 最后一条消息必须是assistant
  if (lastMessage && lastMessage.role === 'assistant') {
    lastMessage.content += chunk
  }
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

  // 从列表中移除
  sessions.value = sessions.value.filter((item) => item.id !== sessionId)

  // 如果删除的是当前会话，切换到下一个
  if (sessionId === currentSessionId.value) {
    currentSessionId.value = sessions.value[0]?.id ?? ''
    if (currentSessionId.value) {
      await loadMessages(currentSessionId.value)
    } else {
      messages.value = []
    }
  }
}

/**
 * 重命名会话
 */
const renameSession = async (sessionId: string, title: string): Promise<void> => {
  await window.electron.ipcRenderer.invoke('session:rename', sessionId, title)

  // 更新本地标题
  const session = sessions.value.find((item) => item.id === sessionId)
  if (session) {
    session.title = title
  }
}

/**
 * 页面初始化
 */
onMounted(async () => {
  // 加载历史会话
  await loadSessions()

  // 监听AI流式数据
  window.electron.ipcRenderer.on('ai:stream-data', onStreamData)

  // 监听标题更新
  window.electron.ipcRenderer.on(
    'session:title-updated',
    (_, data: { sessionId: string; title: string }) => {
      const session = sessions.value.find((item) => item.id === data.sessionId)
      if (session) {
        session.title = data.title
      }
    }
  )
})

onUnmounted(() => {
  window.electron.ipcRenderer.removeAllListeners('ai:stream-data')
})
</script>

<template>
  <div class="chat-shell">
    <div class="sidebar-wrapper">
      <SessionSidebar
        :sessions="sessions"
        :current-session-id="currentSessionId"
        @select="selectSession"
        @create="createNewSession"
        @delete="deleteSession"
        @rename="renameSession"
      />
    </div>

    <main class="chat-page">
      <header class="chat-header">
        <button class="mobile-new-chat" aria-label="新建聊天" @click="createNewSession">+</button>
        <button class="model-switch">
          ChatGPT
          <span aria-hidden="true">⌄</span>
        </button>
      </header>

      <ChatList :messages="messages" />
      <ChatInput @send="handleSend" />
    </main>
  </div>
</template>

<style scoped>
.chat-shell {
  display: grid;
  width: 100%;
  height: 100vh;
  grid-template-columns: 260px minmax(0, 1fr);
  background: var(--chat-background);
}

.model-switch,
.mobile-new-chat {
  border: 0;
  color: var(--chat-text);
  cursor: pointer;
}

.mobile-new-chat {
  display: none;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid var(--chat-border-strong);
  border-radius: 9px;
  background: var(--chat-surface);
  font-size: 21px;
  line-height: 1;
}

.chat-page {
  display: flex;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  background: var(--chat-background);
}

.chat-header {
  display: flex;
  min-height: 64px;
  flex: 0 0 auto;
  align-items: center;
  gap: 12px;
  padding: 0 22px;
}

.model-switch {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 11px;
  border-radius: 12px;
  background: transparent;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.02em;
  transition: background 160ms ease;
}

.model-switch:hover {
  background: var(--chat-surface-muted);
}

.model-switch span {
  color: var(--chat-text-soft);
  font-size: 15px;
}

@media (max-width: 780px) {
  .chat-shell {
    grid-template-columns: minmax(0, 1fr);
  }

  .sidebar-wrapper {
    display: none;
  }

  .chat-header {
    padding-inline: 14px;
    border-bottom: 1px solid var(--chat-border);
  }

  .mobile-new-chat {
    display: grid;
  }
}
</style>
