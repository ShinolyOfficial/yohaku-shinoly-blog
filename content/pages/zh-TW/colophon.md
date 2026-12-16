---
title: 這個站是怎麼構建的
slug: colophon
description: 技術棧、目錄結構與建置流程
order: 2
nav: false
---

一份關於**這份產物本身**的說明。

## 技術棧

| 層 | 選擇 |
| --- | --- |
| 框架 | Next.js App Router（`output: 'export'`） |
| 樣式 | Tailwind CSS v4 + Yohaku 設計令牌 |
| 內容 | Markdown + YAML frontmatter |
| 渲染 | 建置期 unified / remark / rehype |
| 程式碼高亮 | Shiki（建置期，雙主題） |
| 部署 | 任意靜態託管（目錄 `out/`） |

## 建置流程

```bash
git submodule update --init --recursive
pnpm install
pnpm build
```

產物結構：

```text
out/
  index.html            # 跳到預設語言
  zh/ en/ ja/ ko/ zh-TW/
  feed.xml
  sitemap.xml
  robots.txt
  llms.txt
  _next/static/...      # 自託管 JS / CSS / 字型
```

## 沒有的東西

- 沒有 `middleware.ts`
- 沒有 `/api/*` 路由
- 沒有 server actions
- 沒有執行時 OG 圖產生

這些能力不是搬到建置期，就是刪掉了。
