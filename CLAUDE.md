# CLAUDE.md — AI 问答助手

## 项目概述

基于 DeepSeek API 的 AI 问答 Web 应用。前后端分离架构，pnpm monorepo 管理。

## 技术架构

- **前端**: React 18 + TypeScript + Vite 6 + Ant Design 5 + Tailwind CSS 4 + Zustand
- **后端**: Express + TypeScript + OpenAI SDK (指向 DeepSeek API)
- **共享**: shared/ 包提供前后端一致的类型定义

## 目录职责

| 目录 | 职责 |
|------|------|
| `client/src/components/` | 可复用 React 组件 |
| `client/src/pages/` | 路由页面组件 |
| `client/src/hooks/` | 自定义 hooks |
| `client/src/stores/` | Zustand 状态管理 |
| `client/src/services/` | HTTP 请求封装 |
| `server/src/services/` | 业务逻辑（AI 调用） |
| `server/src/controllers/` | 路由处理函数 |
| `server/src/middleware/` | Express 中间件 |
| `server/src/validators/` | Zod 请求校验 |
| `shared/src/types/` | 前后端共享类型 |

## 开发规范

### React
- 全部使用函数组件 + Hooks，不允许 class 组件
- 组件文件使用 `PascalCase.tsx`
- 每个组件文件只导出一个主组件
- 使用 `interface` 而非 `type` 定义 Props

### TypeScript
- 严格模式 (`strict: true`)
- 禁止使用 `any`，未知类型用 `unknown`
- 共享类型定义放在 `shared/` 包中

### 状态管理
- 全局状态使用 Zustand
- 组件局部状态使用 `useState`
- 数据遵循不可变原则，使用 spread 创建新对象

### 样式
- Tailwind CSS 用于布局和间距
- Ant Design 组件用于功能 UI
- 禁止行内样式，除非是动态计算值

## 常用命令

```bash
pnpm dev              # 启动前后端开发服务器
pnpm build            # 构建所有包
pnpm --filter client dev   # 单独启动前端
pnpm --filter server dev   # 单独启动后端
```

## 环境变量

所有敏感配置通过 `.env` 文件管理，模板见 `.env.example`：
- `DEEPSEEK_API_KEY` — DeepSeek API Key（必填）
- `PORT` — 后端端口，默认 3000
- `DEEPSEEK_BASE_URL` — API 地址，默认 `https://api.deepseek.com/v1`

## 关键约束

1. 修改 `shared/` 中的类型后，必须同步检查前后端使用处
2. 前端通过 Vite proxy 转发 `/api` 到后端，开发环境不直连
3. 生产环境 Express 同时托管前端静态文件
4. API Key 绝不提交到代码仓库，使用 `.env` 管理
5. 遵循用户全局 rules 体系（见 ~/.claude/rules/）

## 代码审查

每次修改代码后必须自查：
- [ ] 无 `console.log` 残留
- [ ] 无硬编码密钥
- [ ] 所有用户输入经过校验
- [ ] 错误已正确处理
- [ ] 不可变数据模式
