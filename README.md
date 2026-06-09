# 小红书内容运营 AI 助手

一个用于作品集展示的 AI 辅助内容运营 Web Demo，覆盖从选题策划、内容生成、内容质检、内容管理到数据复盘的完整工作流。

项目不需要登录。内容数据保存在浏览器 `localStorage` 中，并支持 Mock 演示与 DeepSeek API 调用切换。

## 核心功能

- 选题生成：根据产品名称、目标人群、核心卖点和内容目标生成 10 个选题。
- 内容生成：生成小红书标题、封面文案、正文、标签和 CTA。
- 内容质检：检查夸大宣传、过度营销、AI 味、用户痛点和标题具体度。
- 内容库：管理内容 ID、选题、标题、正文、标签、状态、时间和备注。
- 数据复盘：录入曝光、阅读和互动数据，计算互动率、收藏率和评论率。
- Mock / DeepSeek 切换：未配置 DeepSeek 时使用 Mock 数据，配置后通过服务端代理调用模型。

## 技术栈

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- DeepSeek API
- localStorage
- Recharts
- Lucide React

## 本地运行

```bash
npm install
cp .env.example .env.local
npm run dev
```

打开：

```text
http://localhost:3000
```

代码检查和生产构建：

```bash
npm run lint
npm run build
```

## 环境变量

在项目根目录的 `.env.local` 中配置：

```env
DEEPSEEK_API_KEY=your_deepseek_api_key_here
```

`.env.local` 已被 `.gitignore` 忽略，不能提交到 GitHub。仓库中的 `.env.example` 只包含安全占位符。

启动项目后，在页面右上角打开“AI 设置”：

- Provider 选择 `DeepSeek`
- 模型名称填写 `deepseek-v4-flash`
- 页面 API Key 输入框留空
- 保存设置后测试选题生成、内容生成或内容质检

前端请求 `/api/ai`，由 Next.js 服务端读取 `DEEPSEEK_API_KEY` 并调用 DeepSeek。没有配置 Key、请求失败或返回异常时，系统会自动回退到 Mock 数据。OpenAI 和通义目前仅预留配置入口，尚未实现真实调用。

## 项目结构

```text
app/
  api/ai/route.ts    # DeepSeek 服务端代理
  globals.css        # Tailwind 全局样式
  layout.tsx         # 根布局与元信息
  page.tsx           # 工作台与五个业务模块
lib/
  ai.ts              # 前端 AI 调用封装
  mock-ai.ts         # Mock 演示逻辑
  storage.ts         # localStorage 数据读写
  types.ts           # 业务类型
```

## 本地数据

内容库和非敏感 AI 配置保存在浏览器 localStorage：

- `redlab-content-library`
- `redlab-ai-config`

API Key 不会写入 localStorage。

## 合规边界

本项目仅用于作品集展示，不接入小红书真实接口，不做自动发布、爬虫、批量私信或批量互动。
