<script setup lang="ts">
import { onMounted } from 'vue'
import { useChatStore } from '../stores/chat'
import ChatInput from '@renderer/components/chat/ChatInput.vue'
import ChatList from '@renderer/components/chat/ChatList.vue'
import SessionSidebar from '@renderer/components/session/SessionSidebar.vue'

const chatStore = useChatStore()

/**
 * 页面初始化
 */
onMounted(async () => {
  // 加载历史会话
  await chatStore.loadSessions()

  // 监听AI流式数据
  window.electron.ipcRenderer.on('ai:stream-data', chatStore.onStreamData)
  window.electron.ipcRenderer.on('ai:stream-end', chatStore.onStreamEnd)

  // 监听标题更新
  window.electron.ipcRenderer.on(
    'session:title-updated',
    (_, data: { sessionId: string; title: string }) => {
      const session = chatStore.sessions.find((item) => item.id === data.sessionId)
      if (session) {
        session.title = data.title
      }
    }
  )
})
</script>

<template>
  <div class="chat-shell">
    <div class="sidebar-wrapper">
      <SessionSidebar
        :sessions="chatStore.sessions"
        :current-session-id="chatStore.currentSessionId"
        @select="chatStore.selectSession"
        @create="chatStore.createSession"
        @delete="chatStore.deleteSession"
        @rename="chatStore.renameSession"
      />
    </div>

    <main class="chat-page">
      <ChatList :loading="chatStore.streaming" :messages="chatStore.messages" />
      <ChatInput :loading="chatStore.streaming" @send="chatStore.sendMessage" />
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

.chat-page {
  display: flex;
  min-width: 0;
  min-height: 0;
  flex-direction: column;
  background: var(--chat-background);
}

@media (max-width: 780px) {
  .chat-shell {
    grid-template-columns: minmax(0, 1fr);
  }
  .sidebar-wrapper {
    display: none;
  }
}
</style>
