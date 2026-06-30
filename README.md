# MemoLife

MemoLife 是一款以「随手记录 + AI 日记重构 + AI plog 手账生成」为核心的个人生活记忆应用。它把一天里零散的文字、语音、图片和情绪片段，整理成可回看的生活分镜、自然日记和可保存的手账图片。

## Demo Preview

<p>
  <img src="./docs/demo/today.png" alt="MemoLife 今日记录页" width="260" />
  <img src="./docs/demo/studio.png" alt="MemoLife Plog 制作页" width="260" />
  <img src="./docs/demo/memories.png" alt="MemoLife 回忆页" width="260" />
</p>

<img width="732" height="977" alt="image" src="https://github.com/user-attachments/assets/0bdf5325-ee28-4ad4-b6ab-8393d5ae58c7" />
<img width="713" height="914" alt="image" src="https://github.com/user-attachments/assets/f1464825-e8fe-4aa7-bfc6-87ec8da14c05" />
<img width="713" height="968" alt="image" src="https://github.com/user-attachments/assets/3868a30b-d11e-4f00-b2aa-b78f617adfe1" />
<img width="832" height="1061" alt="image" src="https://github.com/user-attachments/assets/c94b8dbf-8c0f-49ff-8bd1-4e748aa73650" />
<img width="847" height="1064" alt="image" src="https://github.com/user-attachments/assets/d7fd0b3a-a30e-40b1-bf20-daf1d39ee5ad" />


## Highlights

- 多形式记录：支持文字、图片、语音入口、心情和轻标签。
- AI 日记：根据当天记录生成标题、三格摘要、正文、今日短句和情绪尾巴。
- Plog 工作台：支持漫画分镜、抠图描边、统一滤镜、文字评论等手账风格。
- AI 主体抠图：抠图描边式可在浏览器本地按主体边缘生成透明贴纸。
- 本地持久化：记录、日记、制作页草稿、上传素材、抠图结果和保存作品刷新后保留。
- 回忆系统：支持日期切换、关键词搜索、主题集合、记录类型筛选和导出。
- 极简漫画线条风格：Paper + Ink 的轻手账视觉，不做营销落地页，首屏就是可用产品。

## Tech Stack

- Vite
- React 19
- TypeScript
- Canvas PNG export
- `@imgly/background-removal` for browser-side subject segmentation
- OpenAI-compatible Responses API for AI diary generation

## Getting Started

```bash
npm install
npm run dev
```

默认本地地址：

```text
http://127.0.0.1:5173
```

生产构建：

```bash
npm run build
```

## AI Diary Configuration

项目支持两种方式配置 AI 日记：

1. 在应用「我的 -> AI 接入」中填写 API Key、Base URL 和模型名。
2. 复制 `.env.example` 为 `.env.local`，填写默认配置。

```env
VITE_OPENAI_API_KEY=
VITE_OPENAI_BASE_URL=https://api.openai.com/v1
VITE_OPENAI_MODEL=gpt-4.1-mini
```

未启用云端 AI、没有填写密钥或请求失败时，应用会明确提示并降级为本地日记草稿。

> 当前是前端原型，适合本地演示或用户自带 key。正式生产环境不应把平台密钥直接暴露在浏览器中，应改为后端代理、短期令牌或明确的用户自带 key 模式。

## Product Docs

- [PRD](./PRD.md)
- [Design Spec](./DESIGN.md)
- [Implementation TODO](./TODO.md)
- [Task Plan](./task_plan.md)
- [Progress Log](./progress.md)

## Current Status

MVP 主路径已跑通：

```text
记录生活片段 -> 生成 AI 日记 -> 制作 Plog 图片 -> 保存 -> 回看
```

下一步重点是 Round 10 QA：移动端布局、完整流程回归、AI 抠图首次加载性能、第三方分割依赖授权和真实 AI 接口生产化方案。
