<script setup lang="ts">
import type { ChatMessage } from '@/types/chat'
import hljs from 'highlight.js'
import { marked } from 'marked'
import { computed } from 'vue'

const props = defineProps<{
  message: ChatMessage
}>()

marked.setOptions({
  breaks: true,
  async: false,
  gfm: true
})

const html = computed(() => {
  const raw = marked.parse(props.message.content) as string
  const temp = document.createElement('div')
  temp.innerHTML = raw

  // 高亮代码块
  temp.querySelectorAll('pre code').forEach((block) => {
    hljs.highlightElement(block as HTMLElement)
  })

  return temp.innerHTML
})
</script>

<template>
  <div class="message-wrapper" :class="message.role">
    <div class="message markdown-body" v-html="html" />
  </div>
</template>

<style scoped>
.message-wrapper {
  display: flex;

  margin-bottom: 16px;
}

.message-wrapper.user {
  justify-content: flex-end;
}

.message-wrapper.assistant {
  justify-content: flex-start;
}

.message {
  max-width: 70%;

  padding: 12px 16px;

  border-radius: 12px;

  line-height: 1.6;

  overflow-x: auto;
}

.user .message {
  background: #1677ff;

  color: white;
}

.assistant .message {
  background: #2a2a2a;

  color: white;
}

.message :deep(pre) {
  padding: 12px;

  border-radius: 8px;

  overflow-x: auto;
}

.message :deep(code) {
  font-family: monospace;
}
</style>
