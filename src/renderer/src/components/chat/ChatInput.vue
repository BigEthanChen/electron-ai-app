<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  send: [message: string]
}>()

defineProps<{
  loading: boolean
}>()

const input = ref('')

const handleSend = (): void => {
  if (!input.value.trim()) return
  emit('send', input.value)
  input.value = ''
}

/**
 * 停止生成
 */
const handleStop = async (): Promise<void> => {
  await window.electron.ipcRenderer.invoke('ai:stop')
}
</script>

<template>
  <footer class="composer-shell">
    <div class="chat-input">
      <textarea
        v-model="input"
        rows="1"
        placeholder="给 AI 发送消息"
        @keydown.enter.exact.prevent="handleSend"
      />
      <!-- 未生成 -->
      <button v-if="!loading" :disabled="!input.trim()" aria-label="发送消息" @click="handleSend">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 19V5m0 0 6 6m-6-6-6 6" />
        </svg>
      </button>
      <!-- 生成中 -->
      <button v-else aria-label="停止生成" @click="handleStop">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
        </svg>
      </button>
    </div>
    <p>AI 生成内容可能有误，请核对重要信息。</p>
  </footer>
</template>

<style scoped>
.composer-shell {
  flex: 0 0 auto;
  padding: 18px 28px 16px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0), var(--chat-background) 30%);
}

.chat-input {
  display: flex;
  width: min(100%, var(--chat-content-width));
  min-height: 58px;
  align-items: flex-end;
  gap: 12px;
  margin: 0 auto;
  padding: 10px 10px 10px 20px;
  border: 1px solid var(--chat-border-strong);
  border-radius: 30px;
  background: var(--chat-surface);
  box-shadow: var(--chat-shadow);
  transition:
    border-color 160ms ease,
    box-shadow 160ms ease;
}

.chat-input:focus-within {
  border-color: #c6c6c6;
  box-shadow:
    0 0 0 3px rgba(16, 163, 127, 0.1),
    var(--chat-shadow);
}

.chat-input textarea {
  flex: 1;
  min-width: 0;
  min-height: 36px;
  max-height: 180px;
  resize: none;
  overflow-y: auto;
  border: none;
  background: transparent;
  color: var(--chat-text);
  padding: 7px 0;
  outline: none;
  line-height: 22px;
}

.chat-input textarea::placeholder {
  color: var(--chat-text-muted);
}

.chat-input button {
  display: grid;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  place-items: center;
  border: none;
  border-radius: 50%;
  background: var(--chat-text);
  color: var(--chat-surface);
  cursor: pointer;
  transition:
    transform 160ms ease,
    opacity 160ms ease,
    background 160ms ease;
}

.chat-input button:hover:not(:disabled) {
  transform: translateY(-1px);
}

.chat-input button:disabled {
  background: #d7d7d7;
  cursor: default;
}

.chat-input svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2.4;
}

.composer-shell p {
  margin-top: 10px;
  color: var(--chat-text-muted);
  font-size: 12px;
  text-align: center;
}

@media (max-width: 640px) {
  .composer-shell {
    padding: 12px 12px 10px;
  }

  .chat-input {
    gap: 8px;
    padding-left: 16px;
  }
}
</style>
