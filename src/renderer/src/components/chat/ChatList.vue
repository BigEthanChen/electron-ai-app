<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { ChatMessage } from '@/types/chat'
import ChatMessageItem from './ChatMessage.vue'

const props = defineProps<{
  messages: ChatMessage[]
}>()

const listRef = ref<HTMLElement>()

// 自动滚动
const scrollToBottom = async (): Promise<void> => {
  await nextTick()

  if (!listRef.value) return

  listRef.value.scrollTop = listRef.value.scrollHeight
}

// 监听消息变化
watch(
  () => props.messages,
  async () => {
    await scrollToBottom()
  },
  { deep: true }
)
</script>

<template>
  <div ref="listRef" class="chat-list">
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
