<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Versions from './components/Versions.vue'
import type { ChatMessage } from '@/types/chat'

const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')
const getSystemInfo = async (): Promise<void> => {
  const result = await window.electron.ipcRenderer.invoke('getSystemInfo')
  console.log('🚀 ~ getSystemInfo ~ result:', result)
}

const fileContent = ref('')
const filePath = ref('')
const selectFile = async (): Promise<void> => {
  const result = await window.electron.ipcRenderer.invoke('select-file')
  console.log('🚀 ~ selectFile ~ result:', result)
  if (!result) return
  filePath.value = result.filePath
  fileContent.value = result.content
}

const messages = ref<ChatMessage[]>([])
const addTestMessage = async (): Promise<void> => {
  await window.electron.ipcRenderer.invoke('chat:add-message', {
    role: 'user',
    content: '你好，这是我的第一条消息'
  })

  loadMessages()
}
const loadMessages = async (): Promise<void> => {
  messages.value = await window.electron.ipcRenderer.invoke('chat:get-messages')
}
onMounted(() => {
  loadMessages()
})

const aiReply = ref('')
const askAI = async (): Promise<void> => {
  aiReply.value = await window.electron.ipcRenderer.invoke('ai:chat', '你好，请介绍一下你自己')
}
</script>

<template>
  <img alt="logo" class="logo" src="./assets/electron.svg" />
  <div class="creator">Powered by electron-vite</div>
  <div class="text">
    Build an Electron app with
    <span class="vue">Vue</span>
    and
    <span class="ts">TypeScript</span>
  </div>
  <p class="tip">Please try pressing <code>F12</code> to open the devTool</p>

  <div class="action">
    <a @click="askAI"> 问AI </a>
  </div>
  <div style="margin-top: 20px; color: white">
    {{ aiReply }}
  </div>

  <div class="actions">
    <div class="action">
      <a href="https://electron-vite.org/" target="_blank" rel="noreferrer">Documentation</a>
    </div>
    <div class="action">
      <a target="_blank" rel="noreferrer" @click="ipcHandle">Send IPC</a>
    </div>
    <div class="action">
      <a target="_blank" rel="noreferrer" @click="getSystemInfo">获取系统信息</a>
    </div>

    <div class="action">
      <a target="_blank" rel="noreferrer" @click="selectFile">选择TXT文件</a>
    </div>
  </div>

  <div style="margin-top: 20px; color: white">
    <p>文件路径：</p>
    <p>{{ filePath }}</p>

    <p style="margin-top: 10px">文件内容：</p>
    <pre>{{ fileContent }}</pre>
  </div>

  <div class="action">
    <a @click="addTestMessage">添加聊天记录</a>
  </div>

  <div style="margin-top: 20px; color: white">
    <div v-for="item in messages" :key="item!.id" style="margin-bottom: 10px">
      <p>ID:{{ item.id }}</p>
      <p>角色：{{ item.role }}</p>
      <p>内容：{{ item.content }}</p>
      <p>时间：{{ item.create_time }}</p>
    </div>
  </div>

  <Versions />
</template>
