# YuruPlan AI - Next.js 版本

智能任务管理应用，使用 Next.js 构建，确保 API Key 安全存储在后端。

## 项目结构

- **前端**: Next.js App Router (`app/` 目录)
- **后端 API**: Next.js API Routes (`app/api/ai/route.ts`)
- **API Key 安全**: DEEPSEEK_API_KEY 仅在后端环境变量中，不会暴露到客户端

## 环境配置

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env.local` 文件（此文件不会被提交到 Git）：

```bash
# 复制示例文件
cp .env.example .env.local
```

在 `.env.local` 中填入你的 Deepseek API Key：

```env
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

**重要**: 
- `.env.local` 文件已添加到 `.gitignore`，不会被提交到版本控制
- API Key 只在服务器端使用，不会暴露到客户端代码中
- 确保不要在前端代码中直接使用 `process.env.DEEPSEEK_API_KEY`

## 运行项目

### 开发模式

```bash
npm run dev
```

应用将在 http://localhost:3000 启动

### 生产构建

```bash
npm run build
npm start
```

## 安全说明

### API Key 保护机制

1. **后端 API Route**: AI 功能通过 `/api/ai` 路由处理，只在服务器端运行
2. **环境变量**: `DEEPSEEK_API_KEY` 存储在 `.env.local` 中，只在服务器端可访问
3. **前端调用**: 前端通过 `fetch('/api/ai')` 调用后端 API，不直接访问 Deepseek API
4. **无客户端暴露**: Next.js 确保服务器端环境变量不会被打包到客户端代码中

### 验证安全性

你可以检查构建后的客户端代码，确认：
- 没有 `DEEPSEEK_API_KEY` 字符串
- 没有直接调用 Deepseek API 的代码（除了后端 API route）

## 技术栈

- **框架**: Next.js 15
- **UI**: React 19
- **样式**: Tailwind CSS
- **AI**: Deepseek-v3.1 API (通过后端 API route 调用)
- **语言**: TypeScript

## 项目特点

- ✅ API Key 安全存储在后端
- ✅ 前后端分离架构
- ✅ TypeScript 类型安全
- ✅ 响应式设计
- ✅ 暗色模式支持
