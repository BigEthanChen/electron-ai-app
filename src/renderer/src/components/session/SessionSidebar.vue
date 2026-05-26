<script setup lang="ts">
import type { ChatSession } from '@/types/chat'

defineProps<{
  sessions: ChatSession[]
  currentSessionId: string
}>()

const emit = defineEmits<{
  select: [sessionId: string]
  create: []
}>()
</script>

<template>
  <aside class="chat-sidebar">
    <button class="new-chat" @click="emit('create')">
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
        @click="emit('select', session.id)"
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
</template>

<style scoped>
.chat-sidebar {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  gap: 18px;
  padding: 14px;
  border-right: 1px solid var(--chat-border);
  background: var(--chat-sidebar);
}

.new-chat,
.history-item {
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

.new-chat span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--chat-border-strong);
  border-radius: 9px;
  background: var(--chat-surface);
  font-size: 18px;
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
</style>
