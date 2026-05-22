<script setup lang="ts">
import type { ChatMessage } from '@/types/chat'

import ChatMessageItem from './ChatMessage.vue'

defineProps<{
  messages: ChatMessage[]
}>()
</script>

<template>
  <div class="chat-list">
    <ChatMessageItem v-for="(item, index) in messages" :key="index" :message="item" />
  </div>
</template>

<style scoped>
.chat-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}
</style>
