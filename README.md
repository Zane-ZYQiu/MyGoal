# MyGoal — AI-Powered Goal Planner

> Break down any goal into daily actionable tasks with AI.

[English](#english) | [中文](#中文)

---

## English

### What is MyGoal?

MyGoal is a personal goal-setting and planning tool that uses AI to turn any goal — big or small — into a structured daily action plan. Unlike specialized apps that only track workouts or habits, MyGoal has no limits on what you can plan.

**Examples of what you can do:**

- "Study for the IELTS exam for 60 days, aiming for a score of 8" — AI generates a full 60-day plan with specific daily tasks for listening, reading, writing, and speaking
- "Read the Bible for 15 minutes every day for a month" — creates a recurring daily task
- "Go to the bank tomorrow to fix my credit card" — a simple one-day task
- "30-day eye care routine" — AI breaks it into daily exercises

### Features

- **AI Plan Generation** — Describe any goal in natural language. AI breaks it into a project with daily tasks, scheduled on a calendar.
- **Two Views** — Project board (organize by goal) and Calendar board (organize by day).
- **Any AI Model** — Works with OpenRouter, supporting models like Claude, GPT, Gemini, Kimi, MiMo, GLM, and any custom model.
- **Bilingual UI** — Full Chinese and English support. Switch anytime from the header or settings.
- **Configurable API** — Bring your own API key and endpoint. Proxy support for region-restricted models.
- **Custom Models** — Pick from presets or type any model ID manually.
- **Local-first** — SQLite database, runs entirely on your machine. No data leaves your computer (except AI API calls).

### Getting Started

#### Prerequisites

- Node.js 20+
- pnpm (recommended) or npm

#### Installation

```bash
# Clone the repo
git clone https://github.com/Zane-ZYQiu/mygoal.git
cd mygoal

# Install dependencies
pnpm install

# Start the dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

#### Configuration

There are two ways to configure API access:

**Option A: Settings page (recommended)**

1. Open the app and go to **Settings** from the sidebar
2. Enter your API Endpoint (e.g., `https://openrouter.ai/api/v1`)
3. Enter your API Key
4. Optionally set a Proxy URL if your region blocks certain models
5. Click **Save Settings**

**Option B: Environment variables**

Create a `.env.local` file in the project root:

```env
OPENROUTER_API_KEY=sk-or-v1-your-key-here
PROXY_URL=http://127.0.0.1:7890   # optional, for proxy
```

#### Usage

1. Click **AI Goal Planner** on the dashboard
2. Describe your goal in plain language (Chinese or English both work)
3. Select an AI model (or type a custom model ID)
4. Review the generated plan — it shows the project name, tasks, schedule, and summary
5. Click **Accept Plan** to save it
6. View your tasks on the **Calendar** or **Projects** page
7. Check off tasks as you complete them

### Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** Tailwind CSS + shadcn/ui
- **Database:** SQLite via better-sqlite3 + Drizzle ORM
- **AI:** Vercel AI SDK + OpenRouter (OpenAI-compatible)
- **Proxy:** undici ProxyAgent
- **Calendar:** FullCalendar

---

## 中文

### MyGoal 是什么？

MyGoal 是一款 AI 驱动的个人目标规划工具。它能将任何目标——无论大小——拆解为每日可执行的具体任务。与只能追踪运动或习惯的专业 App 不同，MyGoal 对规划内容没有任何限制。

**你可以这样使用：**

- "用60天备考雅思，目标8分" — AI 自动生成60天的详细计划，包含听说读写的每日任务
- "每天读15分钟圣经，持续一个月" — 创建每日循环任务
- "明天去银行处理信用卡问题" — 简单的单日任务
- "30天护眼计划" — AI 将目标拆解为每日练习

### 功能特性

- **AI 计划生成** — 用自然语言描述任何目标，AI 将其拆解为项目和每日任务，自动排入日历。
- **双视图** — 项目看板（按目标分类）和日历看板（按日期查看）。
- **多模型支持** — 通过 OpenRouter 接入 Claude、GPT、Gemini、Kimi、MiMo、GLM 等任意模型。
- **中英双语** — 完整的中文和英文界面支持，随时切换。
- **自定义 API** — 使用你自己的 API 密钥和端点。支持代理，解决部分模型的区域限制问题。
- **自定义模型** — 从预设列表选择，或手动输入任意模型 ID。
- **本地优先** — SQLite 数据库，完全在本地运行。除 AI API 调用外，数据不会离开你的电脑。

### 快速开始

#### 环境要求

- Node.js 20+
- pnpm（推荐）或 npm

#### 安装

```bash
# 克隆仓库
git clone https://github.com/Zane-ZYQiu/mygoal.git
cd mygoal

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000)。

#### 配置

有两种方式配置 API：

**方式一：设置页面（推荐）**

1. 打开应用，从侧边栏进入 **设置**
2. 填入 API 端点（例如 `https://openrouter.ai/api/v1`）
3. 填入 API 密钥
4. 如果所在区域无法访问某些模型，可设置代理 URL
5. 点击 **保存设置**

**方式二：环境变量**

在项目根目录创建 `.env.local` 文件：

```env
OPENROUTER_API_KEY=sk-or-v1-你的密钥
PROXY_URL=http://127.0.0.1:7890   # 可选，用于代理
```

#### 使用方法

1. 在仪表盘点击 **AI 目标规划器**
2. 用自然语言描述你的目标（中文或英文均可）
3. 选择 AI 模型（或手动输入自定义模型 ID）
4. 查看生成的计划 — 包含项目名称、任务列表、日程安排和摘要
5. 点击 **接受计划** 保存
6. 在 **日历** 或 **项目** 页面查看任务
7. 完成任务后打勾标记

### 技术栈

- **框架：** Next.js 16（App Router、Turbopack）
- **界面：** Tailwind CSS + shadcn/ui
- **数据库：** SQLite（better-sqlite3 + Drizzle ORM）
- **AI：** Vercel AI SDK + OpenRouter（OpenAI 兼容）
- **代理：** undici ProxyAgent
- **日历：** FullCalendar

---

## License

MIT
