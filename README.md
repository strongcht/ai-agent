# AI 问答助手

基于 DeepSeek 大模型的智能问答 Web 应用，支持流式对话、多轮会话管理、Markdown 渲染。

## 功能特性

- 流式 AI 对话，打字机效果实时输出
- 多轮对话上下文管理
- 对话历史持久化（localStorage）
- Markdown 渲染 + 代码语法高亮
- 模型切换（DeepSeek-V3 / DeepSeek-R1）
- System Prompt 自定义
- 支持部署到云服务器

## 技术栈

| 层 | 技术 |
|------|------|
| 前端 | React 18, TypeScript, Vite 6, Ant Design 5, Tailwind CSS 4, Zustand |
| 后端 | Node.js 22, Express, TypeScript, OpenAI SDK |
| AI | DeepSeek API (V3 / R1) |
| 工程化 | pnpm workspace, ESLint, Prettier |

## 本地开发

### 环境要求

- Node.js >= 22
- pnpm >= 9

### 安装与启动

```bash
# 安装依赖
pnpm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入 DEEPSEEK_API_KEY

# 启动开发服务器
pnpm dev
```

前端: http://localhost:5173
后端: http://localhost:3000

### 构建

```bash
pnpm build
```

## 项目结构

```
ai-agent/
├── client/          # React 前端
│   └── src/
│       ├── components/   # 可复用组件 (chat/, layout/, common/)
│       ├── pages/        # 页面 (ChatPage, SettingsPage)
│       ├── hooks/        # 自定义 hooks (useChat)
│       ├── services/     # API 调用封装
│       ├── stores/       # Zustand 状态管理
│       └── types/        # TypeScript 类型
├── server/          # Express 后端
│   └── src/
│       ├── routes/       # API 路由
│       ├── controllers/  # 请求处理
│       ├── services/     # DeepSeek API 封装
│       ├── middleware/   # 错误处理、限流
│       └── validators/   # Zod 校验
└── shared/          # 前后端共享类型
```

## 部署

参见 [部署指南](README.md#部署架构)，支持 Docker 和 PM2 + Nginx 两种方式。

```bash
# Docker 部署
docker build -t ai-agent .
docker run -d -p 3000:3000 --env-file .env ai-agent

# PM2 部署
pnpm build
pm2 start ecosystem.config.js
```
