<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { ChatMessage } from '@/types/chat'
import ChatMessageItem from './ChatMessage.vue'

const props = defineProps<{
  messages: ChatMessage[]
  loading: boolean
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
    <div v-if="!messages.length" class="empty-chat">
      <span class="empty-mark">AI</span>
      <h1>有什么可以帮忙的？</h1>
      <div class="empty-prompts" aria-hidden="true">
        <span>解释一个复杂概念</span>
        <span>整理今天的想法</span>
        <span>帮我开始写代码</span>
      </div>
    </div>

    <div v-else class="message-list">
      <ChatMessageItem
        v-for="(item, index) in messages"
        :key="index"
        :message="item"
        :loading="loading"
        :is-last="index === messages.length - 1"
      />
    </div>
  </div>
</template>

<style scoped>
.chat-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scroll-behavior: smooth;
}

.message-list {
  width: min(100%, var(--chat-content-width));
  margin: 0 auto;
  padding: 36px 32px 20px;
}

.empty-chat {
  display: grid;
  width: min(100%, 760px);
  min-height: calc(100% - 30px);
  align-content: center;
  justify-items: center;
  gap: 20px;
  margin: 0 auto;
  padding: 32px;
  text-align: center;
}

.empty-mark {
  display: grid;
  width: 48px;
  height: 48px;
  place-items: center;
  border-radius: 16px;
  background: var(--chat-text);
  color: var(--chat-surface);
  box-shadow: 0 12px 28px rgba(13, 13, 13, 0.14);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.empty-chat h1 {
  color: var(--chat-text);
  font-size: clamp(28px, 4vw, 34px);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.05em;
}

.empty-prompts {
  display: flex;
  max-width: 100%;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.empty-prompts span {
  padding: 10px 14px;
  border: 1px solid var(--chat-border);
  border-radius: 999px;
  background: var(--chat-surface);
  color: var(--chat-text-soft);
  box-shadow: 0 1px 2px rgba(15, 15, 15, 0.04);
  font-size: 13px;
}

@media (max-width: 640px) {
  .message-list {
    padding: 24px 16px 16px;
  }

  .empty-chat {
    min-height: calc(100% - 12px);
    padding: 20px;
  }
}
</style>
