<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import type { ChatSession } from '@/types/chat'

const props = defineProps<{
  session: ChatSession
  active: boolean
}>()

const emit = defineEmits<{
  select: [sessionId: string]
  delete: [sessionId: string]
  rename: [sessionId: string, title: string]
}>()

/**
 * 是否显示菜单
 */
const showMenu = ref(false)

/**
 * 是否编辑中
 */
const editing = ref(false)

/**
 * 点击外部关闭菜单
 */
const rootRef = ref<HTMLElement | null>(null)
const closeMenu = (e: MouseEvent): void => {
  const target = e.target as Node
  // 点击外部
  if (rootRef.value && !rootRef.value.contains(target)) {
    showMenu.value = false
  }
}

onMounted(() => document.addEventListener('click', closeMenu, true))
onUnmounted(() => document.removeEventListener('click', closeMenu, true))

/**
 * 编辑标题
 */
const editTitle = ref(props.session.title)

/** input 模板引用 */
const inputRef = ref<HTMLInputElement | null>(null)

/**
 * 开始重命名
 */
const startRename = (): void => {
  editTitle.value = props.session.title
  editing.value = true
  showMenu.value = false
  nextTick(() => {
    inputRef.value?.focus()
    inputRef.value?.select()
  })
}

/**
 * 保存重命名
 */
const saveRename = (): void => {
  const title = editTitle.value.trim()
  if (!title) {
    return
  }

  emit('rename', props.session.id, title)
  editing.value = false
}

/**
 * ESC取消
 */
const cancelRename = (): void => {
  editTitle.value = props.session.title
  editing.value = false
}
</script>

<template>
  <div ref="rootRef" class="session-item" :class="{ active }" @click="emit('select', session.id)">
    <!-- 编辑状态 -->
    <template v-if="editing">
      <input
        ref="inputRef"
        v-model="editTitle"
        class="rename-input"
        @click.stop
        @keyup.enter="saveRename"
        @keyup.esc="cancelRename"
        @blur="saveRename"
      />
    </template>

    <!-- 普通状态 -->
    <template v-else>
      <span class="title">
        {{ session.title }}
      </span>

      <!-- 更多菜单 -->
      <div class="menu-wrapper">
        <button class="menu-btn" @click.stop="showMenu = !showMenu">⋯</button>

        <!-- Dropdown -->
        <div v-if="showMenu" class="dropdown">
          <div class="dropdown-item" @click.stop="startRename">重命名</div>

          <div class="dropdown-item delete" @click.stop="emit('delete', session.id)">删除</div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.session-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  margin-bottom: 2px;
  border-radius: 10px;
  cursor: pointer;
  color: var(--chat-text);
  font-size: 14px;
  transition: background 0.12s;
}

.session-item:not(.active):hover {
  background: var(--chat-surface-muted);
}

.session-item.active {
  background: var(--chat-surface-hover);
}

.title {
  flex: 1;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.menu-wrapper {
  position: relative;
  flex-shrink: 0;
}

.menu-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  opacity: 0;
  background: transparent;
  border: none;
  color: var(--chat-text-muted);
  cursor: pointer;
  font-size: 16px;
  border-radius: 6px;
  transition:
    opacity 0.12s,
    background 0.12s;
}

.session-item:hover .menu-btn {
  opacity: 1;
}

.menu-btn:hover {
  background: var(--chat-border);
}

.dropdown {
  position: absolute;
  top: 30px;
  right: 0;
  background: var(--chat-surface);
  border: 1px solid var(--chat-border);
  border-radius: 10px;
  overflow: hidden;
  z-index: 10;
  min-width: 110px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.dropdown-item {
  padding: 9px 14px;
  cursor: pointer;
  color: var(--chat-text);
  font-size: 13px;
  transition: background 0.1s;
}

.dropdown-item:hover {
  background: var(--chat-surface-hover);
}

.delete {
  color: #e74c3c;
}

.rename-input {
  width: 100%;
  background: var(--chat-surface);
  border: 1px solid var(--chat-border-strong);
  outline: none;
  color: var(--chat-text);
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 13px;
}
</style>
