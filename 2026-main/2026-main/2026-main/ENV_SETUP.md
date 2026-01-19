# 环境变量配置指南

## 设置 DEEPSEEK_API_KEY

### 步骤 1: 创建环境变量文件

在项目根目录创建 `.env.local` 文件：

```bash
# Windows (PowerShell)
New-Item -Path .env.local -ItemType File

# Linux/Mac
touch .env.local
```

### 步骤 2: 添加 API Key

在 `.env.local` 文件中添加以下内容：

```env
DEEPSEEK_API_KEY=your_actual_deepseek_api_key_here
```

将 `your_actual_deepseek_api_key_here` 替换为你的实际 Deepseek API Key。

### 步骤 3: 验证配置

1. 确保 `.env.local` 文件在项目根目录（与 `package.json` 同级）
2. 确保文件已添加到 `.gitignore`（不会被提交到 Git）
3. 重启开发服务器：`npm run dev`

## 安全提示

- ✅ `.env.local` 文件已添加到 `.gitignore`，不会被提交到版本控制
- ✅ API Key 只在服务器端（`app/api/ai/route.ts`）使用
- ✅ 前端代码不会访问 `process.env.DEEPSEEK_API_KEY`
- ❌ 不要在客户端代码中使用 API Key
- ❌ 不要将 `.env.local` 文件提交到 Git

## 获取 Deepseek API Key

如果你还没有 Deepseek API Key，可以：
1. 访问 [Deepseek 官网](https://platform.deepseek.com/)
2. 注册账号并创建新的 API Key
3. 复制并粘贴到 `.env.local` 文件中
