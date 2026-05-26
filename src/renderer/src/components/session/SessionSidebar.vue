<script setup lang="ts">
import SessionItem from './SessionItem.vue'
import type { ChatSession } from '@/types/chat'

defineProps<{
  sessions: ChatSession[]
  currentSessionId: string
}>()

const emit = defineEmits<{
  select: [sessionId: string]
  create: []
  delete: [sessionId: string]
  rename: [sessionId: string, title: string]
}>()
</script>

<template>
  <div class="sidebar">
    <button class="new-chat-btn" @click="emit('create')">+ 新建聊天</button>

    <div class="session-list">
      <SessionItem
        v-for="item in sessions"
        :key="item.id"
        :session="item"
        :active="currentSessionId === item.id"
        @select="emit('select', $event)"
        @delete="emit('delete', $event)"
        @rename="(id, title) => emit('rename', id, title)"
      />
    </div>
  </div>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 12px 10px;
  background: var(--chat-sidebar);
  border-right: 1px solid var(--chat-border);
  user-select: none;
}

.new-chat-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 42px;
  padding: 0 12px;
  border: 1px solid var(--chat-border);
  border-radius: 10px;
  background: var(--chat-surface);
  color: var(--chat-text);
  font-size: 14px;
  cursor: pointer;
  transition: background 0.15s;
  flex-shrink: 0;
}

.new-chat-btn:hover {
  background: var(--chat-surface-hover);
}

.session-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin-top: 12px;
}
</style>
