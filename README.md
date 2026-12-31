# Daily Pulse · 每日脉搏

由 **n8n** 一键采集公开信息源（科技与 AI、娱乐与文化、X 热门讨论、YouTube 热门视频），经 **Gemini AI** 提炼简报后提交到 `content/digests/*.json`，自动触发 **Vercel** 构建发布的极简科技杂志风资讯站。

## 数据流

```text
n8n 一键采集 → Brave Search (Web + Videos) → 去重整理 → Gemini 生成中文简报
    ├─→ Google Drive (归档备份)
    └─→ GitHub (content/digests/YYYY-MM-DD_HHmm.json) → Vercel 自动重建上线
```

## 本地开发

```bash
npm install
npm run dev
```

## 添加一期数据

向 `content/digests/` 新增任意 `*.json` 文件（遵循 `src/lib/types.ts` 中的 `DigestIssue` 结构）并推送至 `main` 分支即可。
