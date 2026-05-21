<script setup lang="ts">
import { ref } from 'vue'

const aiReply = ref('')

const askAI = async (): Promise<void> => {
  aiReply.value = await window.electron.ipcRenderer.invoke('ai:chat', '你好')
}
</script>

<template>
  <div>
    <button @click="askAI">问AI</button>

    <div>
      {{ aiReply }}
    </div>
  </div>
</template>
