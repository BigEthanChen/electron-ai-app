<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

import ChatInput from '@renderer/components/chat/ChatInput.vue'
import ChatList from '@renderer/components/chat/ChatList.vue'
import type { ChatMessage } from '@/types/chat'

const messages = ref<ChatMessage[]>([])

const handleNewChat = (): void => {
  messages.value = []
}

const handleSend = (message: string): void => {
  // 用户消息
  messages.value.push({ role: 'user', content: message })

  // AI空消息
  messages.value.push({ role: 'assistant', content: '' })

  window.electron.ipcRenderer.send('ai:stream', message)
}

const onStreamData = (_: unknown, chunk: string): void => {
  const last = messages.value[messages.value.length - 1]

  if (!last) return

  last.content += chunk
}

onMounted(() => {
  window.electron.ipcRenderer.on('ai:stream-data', onStreamData)
})

onUnmounted(() => {
  window.electron.ipcRenderer.removeAllListeners('ai:stream-data')
})
</script>

<template>
  <div class="chat-shell">
    <aside class="chat-sidebar">
      <button class="new-chat" @click="handleNewChat">
        <span aria-hidden="true">+</span>
        新建聊天
      </button>

      <section class="chat-history" aria-label="聊天记录">
        <p>今天</p>
        <button class="history-item">
          <span aria-hidden="true"></span>
          当前对话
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
        <button class="mobile-new-chat" aria-label="新建聊天" @click="handleNewChat">+</button>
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
  background: var(--chat-surface-hover);
  text-align: left;
  white-space: nowrap;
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
