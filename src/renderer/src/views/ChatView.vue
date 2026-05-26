<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

import ChatInput from '@renderer/components/chat/ChatInput.vue'
import ChatList from '@renderer/components/chat/ChatList.vue'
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
  // 当前会话为空时不重复创建
  if (messages.value.length === 0) return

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
const handleSend = (message: string): void => {
  // 没会话先创建
  if (!currentSessionId.value) return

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
 * 页面初始化
 */
onMounted(async () => {
  // 加载历史会话
  await loadSessions()

  // 监听AI流式数据
  window.electron.ipcRenderer.on('ai:stream-data', onStreamData)
})

onUnmounted(() => {
  window.electron.ipcRenderer.removeAllListeners('ai:stream-data')
})
</script>

<template>
  <div class="chat-shell">
    <aside class="chat-sidebar">
      <button class="new-chat" @click="createNewSession">
        <span aria-hidden="true">+</span>
        新建聊天
      </button>

      <section class="chat-history" aria-label="聊天记录">
        <p>聊天记录</p>
        <button
          v-for="session in sessions"
          :key="session.id"
          class="history-item"
          :class="{ active: session.id === currentSessionId }"
          @click="selectSession(session.id)"
        >
          <span aria-hidden="true"></span>
          {{ session.title }}
        </button>
      </section>

      <div class="sidebar-account">
        <span class="account-avatar">AI</span>
        <div>
          <strong>桌面助手</strong>
          <small>白天模式</small>
        </div>
      </div>
    </aside>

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

.chat-sidebar {
  display: flex;
  min-height: 0;
  flex-direction: column;
  gap: 18px;
  padding: 14px;
  border-right: 1px solid var(--chat-border);
  background: var(--chat-sidebar);
}

.new-chat,
.history-item,
.model-switch,
.mobile-new-chat {
  border: 0;
  color: var(--chat-text);
  cursor: pointer;
}

.new-chat {
  display: flex;
  min-height: 44px;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  transition: background 160ms ease;
}

.new-chat:hover,
.history-item:hover {
  background: var(--chat-surface-hover);
}

.new-chat span,
.mobile-new-chat {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 1px solid var(--chat-border-strong);
  border-radius: 9px;
  background: var(--chat-surface);
  font-size: 21px;
  line-height: 1;
}

.chat-history {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.chat-history p {
  padding: 0 12px 8px;
  color: var(--chat-text-muted);
  font-size: 12px;
  font-weight: 600;
}

.history-item {
  display: flex;
  width: 100%;
  min-height: 42px;
  align-items: center;
  gap: 10px;
  overflow: hidden;
  padding: 0 12px;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  white-space: nowrap;
}

.history-item.active {
  background: var(--chat-surface-hover);
  box-shadow: inset 0 0 0 1px var(--chat-border-strong);
}

.history-item span {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: var(--chat-accent);
}

.sidebar-account {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  border-radius: 14px;
  background: var(--chat-surface);
  box-shadow: inset 0 0 0 1px var(--chat-border);
}

.account-avatar {
  display: grid;
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 50%;
  background: var(--chat-text);
  color: var(--chat-surface);
  font-size: 12px;
  font-weight: 700;
}

.sidebar-account strong,
.sidebar-account small {
  display: block;
  line-height: 1.25;
}

.sidebar-account strong {
  font-size: 14px;
  font-weight: 600;
}

.sidebar-account small {
  color: var(--chat-text-soft);
  font-size: 12px;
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

.mobile-new-chat {
  display: none;
  background: var(--chat-surface);
}

@media (max-width: 780px) {
  .chat-shell {
    grid-template-columns: minmax(0, 1fr);
  }

  .chat-sidebar {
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
