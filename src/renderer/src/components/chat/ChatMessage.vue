<script setup lang="ts">
import type { ChatMessage } from '@/types/chat'
import {
  bindCodeCopyButtons,
  bindMarkdownImageFallbacks,
  renderMarkdown
} from '@renderer/utils/markdownRenderer'
import { computed, onMounted, ref, watchEffect } from 'vue'

const props = defineProps<{
  message: ChatMessage
  loading: boolean
  isLast: boolean
}>()

const emit = defineEmits<{
  regenerate: []
}>()

const wrapperRef = ref<HTMLElement | null>(null)
const messageRef = ref<HTMLElement | null>(null)

const html = computed(() => {
  return renderMarkdown(props.message.content)
})

onMounted(() => {
  bindCodeCopyButtons(wrapperRef.value!)
})

watchEffect(() => {
  if (!messageRef.value || !props.message.content) return

  messageRef.value.innerHTML = html.value
  bindMarkdownImageFallbacks(messageRef.value)
})
</script>

<template>
  <div ref="wrapperRef" class="message-wrapper" :class="message.role">
    <span
      v-if="message.role === 'assistant' && (message.content || (loading && isLast))"
      class="assistant-avatar"
    >
      AI
    </span>
    <div class="message-body">
      <div v-if="message.content" ref="messageRef" class="message markdown-body" />
      <div v-else-if="loading && isLast" class="message typing" aria-label="正在生成回复">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <button
        v-if="message.role === 'assistant' && message.content && !(loading && isLast)"
        class="regen-btn"
        title="重新生成"
        @click="emit('regenerate')"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.message-wrapper {
  display: flex;
  width: 100%;
  gap: 16px;
  margin-bottom: 30px;
}

.message-wrapper.user {
  justify-content: flex-end;
}

.message-wrapper.assistant {
  align-items: flex-start;
  justify-content: flex-start;
}

.assistant-avatar {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 auto;
  place-items: center;
  margin-top: 1px;
  border-radius: 11px;
  background: var(--chat-text);
  color: var(--chat-surface);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.message {
  min-width: 0;
  max-width: 100%;
  color: var(--chat-text);
  line-height: 1.6;
  overflow-x: auto;
  overflow-wrap: anywhere;
}

.message-body {
  min-width: 0;
  max-width: 100%;
}

.user .message-body {
  max-width: min(78%, 680px);
}

.user .message-body .message {
  padding: 11px 18px;
  border-radius: 24px;
  background: var(--chat-surface-muted);
}

.assistant .message-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.assistant .message {
  padding: 3px 2px;
}

.typing {
  display: flex;
  width: max-content;
  align-items: center;
  gap: 5px;
  min-height: 32px;
}

.typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--chat-text-muted);
  animation: pulse 1.1s ease-in-out infinite;
}

.typing span:nth-child(2) {
  animation-delay: 120ms;
}

.typing span:nth-child(3) {
  animation-delay: 240ms;
}

.message :deep(p + p),
.message :deep(p + ul),
.message :deep(p + ol),
.message :deep(ul + p),
.message :deep(ol + p),
.message :deep(pre + p) {
  margin-top: 14px;
}

.message :deep(h1),
.message :deep(h2),
.message :deep(h3) {
  margin: 18px 0 10px;
  font-weight: 650;
  line-height: 1.25;
  letter-spacing: -0.025em;
}

.message :deep(h1:first-child),
.message :deep(h2:first-child),
.message :deep(h3:first-child) {
  margin-top: 0;
}

.message :deep(ul),
.message :deep(ol) {
  display: grid;
  gap: 7px;
  padding-left: 24px;
}

.message :deep(a) {
  color: #0b6bcb;
  text-underline-offset: 2px;
}

.message :deep(blockquote) {
  margin: 14px 0;
  padding-left: 14px;
  border-left: 3px solid var(--chat-border-strong);
  color: var(--chat-text-soft);
}

.message :deep(.code-block) {
  margin: 14px 0;
  border: 1px solid var(--chat-border);
  border-radius: 14px;
  background: #f7f7f8;
  overflow: hidden;
}

.message :deep(.code-toolbar) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 36px;
  padding: 0 14px;
  border-bottom: 1px solid var(--chat-border);
  background: #eeeeef;
  color: var(--chat-text-soft);
  font-size: 12px;
  font-weight: 600;
  text-transform: lowercase;
}

.message :deep(.copy-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #4a4a4a;
  cursor: pointer;
  transition: background 0.15s;
}

.message :deep(.copy-btn::before) {
  content: '';
  display: block;
  width: 14px;
  height: 14px;
  background: currentColor;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='9' y='9' width='13' height='13' rx='2' ry='2'%3E%3C/rect%3E%3Cpath d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'%3E%3C/path%3E%3C/svg%3E");
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='9' y='9' width='13' height='13' rx='2' ry='2'%3E%3C/rect%3E%3Cpath d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'%3E%3C/path%3E%3C/svg%3E");
  -webkit-mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
}

.message :deep(.copy-btn:hover) {
  background: #d9d9db;
}

.message :deep(.copy-btn.copied) {
  color: #10a37f;
}

.message :deep(.copy-btn.copied::before) {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'%3E%3C/polyline%3E%3C/svg%3E");
  -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'%3E%3C/polyline%3E%3C/svg%3E");
}

.message :deep(pre) {
  margin: 0;
  padding: 14px 16px;
  background: transparent;
  overflow-x: auto;
}

.message :deep(code),
.message :deep(pre) {
  font-family: 'Cascadia Code', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
  font-size: 0.92em;
}

.message :deep(:not(pre) > code) {
  padding: 2px 5px;
  border: 1px solid var(--chat-border);
  border-radius: 6px;
  background: #f7f7f8;
}

.message :deep(pre code) {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
}

.message :deep(.katex-display) {
  margin: 16px 0;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 6px 2px;
}

.message :deep(.katex) {
  font-size: 1.08em;
}

.message :deep(.markdown-image) {
  margin: 16px 0;
}

.message :deep(.markdown-image img) {
  display: block;
  max-width: 100%;
  max-height: 420px;
  border: 1px solid var(--chat-border);
  border-radius: 16px;
  background: var(--chat-surface-muted);
  object-fit: contain;
}

.message :deep(.markdown-image.is-broken img) {
  display: none;
}

.message :deep(.markdown-image-fallback) {
  display: none;
  min-height: 180px;
  align-items: center;
  justify-content: center;
  padding: 24px;
  border: 1px dashed var(--chat-border-strong);
  border-radius: 16px;
  background:
    linear-gradient(135deg, rgba(16, 163, 127, 0.08), rgba(13, 13, 13, 0.03)),
    var(--chat-surface-muted);
  color: var(--chat-text-soft);
  font-size: 14px;
  text-align: center;
}

.message :deep(.markdown-image.is-broken .markdown-image-fallback),
.message :deep(span.markdown-image-fallback) {
  display: flex;
}

.message :deep(.markdown-image figcaption) {
  margin-top: 7px;
  color: var(--chat-text-muted);
  font-size: 12px;
  text-align: center;
}

.message :deep(.emoji) {
  display: inline-block;
  min-width: 1.1em;
  font-family: 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif;
  line-height: 1;
  vertical-align: -0.12em;
}

.message :deep(table) {
  width: 100%;
  margin: 14px 0;
  border-collapse: collapse;
  border-radius: 12px;
  overflow: hidden;
}

.message :deep(th),
.message :deep(td) {
  padding: 9px 12px;
  border: 1px solid var(--chat-border);
  text-align: left;
}

.message :deep(th) {
  background: var(--chat-surface-muted);
  font-weight: 600;
}

.regen-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin-top: 4px;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--chat-text-muted);
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}

.regen-btn:hover {
  background: var(--chat-surface-muted);
  color: var(--chat-text);
}

@keyframes pulse {
  0%,
  80%,
  100% {
    opacity: 0.35;
    transform: translateY(0);
  }

  40% {
    opacity: 1;
    transform: translateY(-2px);
  }
}

@media (max-width: 640px) {
  .message-wrapper {
    gap: 11px;
    margin-bottom: 24px;
  }

  .assistant-avatar {
    width: 28px;
    height: 28px;
    border-radius: 10px;
  }

  .user .message-body {
    max-width: 92%;
  }
}
</style>
