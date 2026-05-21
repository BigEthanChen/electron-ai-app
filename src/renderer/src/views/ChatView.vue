<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const content = ref('')

const askAI = (): void => {
  content.value = ''
  window.electron.ipcRenderer.send('ai:stream', '请介绍一下你自己')
}

const onStreamData = (_: unknown, chuck: string): void => {
  content.value += chuck
}

const onStreamEnd = (): void => {
  console.log('AI 回复完成')
}

onMounted(() => {
  window.electron.ipcRenderer.on('ai:stream-data', onStreamData)
  window.electron.ipcRenderer.on('ai:stream-end', onStreamEnd)
})

onUnmounted(() => {
  window.electron.ipcRenderer.removeAllListeners('ai:stream-data')
  window.electron.ipcRenderer.removeAllListeners('ai:stream-end')
})
</script>

<template>
  <div>
    <button @click="askAI">流式问AI</button>

    <div style="margin-top: 20px">
      {{ content }}
    </div>
  </div>
</template>
