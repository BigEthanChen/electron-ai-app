<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  send: [message: string]
}>()

const input = ref('')

const handleSend = (): void => {
  if (!input.value.trim()) return

  emit('send', input.value)

  input.value = ''
}
</script>

<template>
  <div class="chat-input">
    <input v-model="input" placeholder="请输入内容..." @keydown.enter="handleSend" />

    <button @click="handleSend">发送</button>
  </div>
</template>

<style scoped>
.chat-input {
  width: 100vw;
  display: flex;
  gap: 12px;
  padding: 20px;
  border-top: 1px solid #333;
}

.chat-input input {
  flex: 1;
  background: #2a2a2a;
  border: none;
  color: white;
  padding: 12px;
  border-radius: 8px;
  outline: none;
}

.chat-input button {
  background: #1677ff;
  color: white;
  border: none;
  padding: 0 20px;
  border-radius: 8px;
  cursor: pointer;
}
</style>
