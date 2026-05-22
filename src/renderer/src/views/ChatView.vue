<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

import ChatInput from '@renderer/components/chat/ChatInput.vue'
import ChatList from '@renderer/components/chat/ChatList.vue'
import type { ChatMessage } from '@/types/chat'

const messages = ref<ChatMessage[]>([])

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
  <div class="chat-page">
    <ChatList :messages="messages" />
    <ChatInput @send="handleSend" />
  </div>
</template>

<style scoped>
.chat-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #1e1e1e;
}
</style>
