# Electron AI Chat

基于 Electron + Vue 3 + TypeScript 构建的桌面端 AI 对话应用。

## 功能特性

- **流式对话** — 支持 SSE 流式响应，AI 回复逐字呈现，可随时中断生成
- **会话管理** — 创建、切换、重命名、删除会话，自动生成聊天标题
- **消息持久化** — 基于 SQLite 本地存储，对话数据不丢失
- **Markdown 渲染** — 支持 GFM 语法、代码高亮（15+ 语言）、数学公式（KaTeX）、Emoji 短代码
- **代码块复制** — 一键复制代码，带复制状态反馈
- **性能优化** — 流式数据 100ms 批量渲染，数据库 500ms 批量持久化
- **响应式布局** — 小屏自动隐藏侧边栏

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | Electron 39 + Vue 3 + TypeScript |
| 构建 | electron-vite + electron-builder |
| 状态管理 | Pinia |
| 数据库 | better-sqlite3 |
| Markdown | marked + highlight.js + KaTeX + DOMPurify |
| 样式 | CSS Variables |

## 项目结构

```text
src/
├── main/                    # 主进程
│   ├── index.ts             # 入口，窗口创建与 IPC 注册
│   ├── database/
│   │   └── index.ts         # SQLite 初始化与建表
│   ├── services/
│   │   ├── aiService.ts     # AI 流式调用与中断控制
│   │   ├── messageService.ts # 消息 CRUD
│   │   └── sessionService.ts # 会话 CRUD
│   └── ipc/
│       ├── ai.ts            # AI 对话 IPC（流式推送 + 批量持久化）
│       ├── message.ts       # 消息 IPC
│       ├── session.ts       # 会话 IPC
│       └── file.ts          # 文件 IPC
├── preload/
│   └── index.ts             # 预加载脚本
├── renderer/                # 渲染进程
│   └── src/
│       ├── views/
│       │   └── ChatView.vue # 主界面（侧边栏 + 聊天区）
│       ├── components/
│       │   ├── chat/
│       │   │   ├── ChatList.vue    # 消息列表
│       │   │   ├── ChatMessage.vue # 单条消息（Markdown 渲染）
│       │   │   └── ChatInput.vue   # 输入框
│       │   └── session/
│       │       ├── SessionSidebar.vue # 会话侧边栏
│       │       └── SessionItem.vue   # 单个会话项
│       ├── stores/
│       │   └── chat.ts      # Pinia 状态（会话/消息/流式缓冲）
│       └── utils/
│           └── markdownRenderer.ts # Markdown 渲染器
└── types/
    └── chat.ts              # ChatMessage / ChatSession 类型定义
```

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 配置环境变量

在项目根目录创建 `.env` 文件：

```env
BASE_URL=https://your-api-endpoint
API_KEY=your-api-key
MODEL=your-model-name
```

### 开发模式

```bash
npm run dev
```

### 类型检查

```bash
npm run typecheck
```

### 构建

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## 架构说明

### 数据流

```text
用户输入 → ChatInput → Pinia Store → IPC (ai:stream) → 主进程 aiService
                                                          ↓ SSE 流式请求
主进程 ← AI API ← chunk ← ← ← ← ← ← ← ← ← ← ← ← ← ← ←
  ↓ ipcRenderer.send('ai:stream-data')
渲染进程 Pinia Store (100ms 批量渲染) → ChatMessage (Markdown 渲染)
主进程 (500ms 批量持久化) → SQLite
```

### IPC 通道

| 通道 | 方向 | 说明 |
|------|------|------|
| `ai:stream` | 渲染→主 | 发起流式对话 |
| `ai:stream-data` | 主→渲染 | 推送 AI 文本片段 |
| `ai:stream-end` | 主→渲染 | 流式响应结束 |
| `ai:stop` | 渲染→主 | 中断当前生成 |
| `session:list` | 渲染→主 | 获取会话列表 |
| `session:create` | 渲染→主 | 创建会话 |
| `session:delete` | 渲染→主 | 删除会话 |
| `session:rename` | 渲染→主 | 重命名会话 |
| `message:list` | 渲染→主 | 获取会话消息 |

## 开发工具

推荐 VS Code 扩展：

- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
- [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar)

## License

MIT
