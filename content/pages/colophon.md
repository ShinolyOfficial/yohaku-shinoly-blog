---
title: 这个站点是怎么构建的
slug: colophon
description: 技术栈、目录结构与构建流程
order: 2
nav: false
---

一份关于**这份产物本身**的说明。

## 技术栈

| 层 | 选择 |
| --- | --- |
| 框架 | Next.js App Router（`output: 'export'`） |
| 样式 | Tailwind CSS v4 + Yohaku 设计令牌 |
| 内容 | Markdown + YAML frontmatter |
| 渲染 | 构建期 unified / remark / rehype |
| 代码高亮 | Shiki（构建期，双主题） |
| 部署 | 任意静态托管（目录 `out/`） |

## 构建流程

```bash
git submodule update --init --recursive
pnpm install
pnpm build
```

产物结构：

```text
out/
  index.html            # 跳到默认语言
  zh/ en/ ja/ ko/ zh-TW/
  feed.xml
  sitemap.xml
  robots.txt
  llms.txt
  _next/static/...      # 自托管 JS / CSS / 字体
```

## 没有的东西

- 没有 `middleware.ts`
- 没有 `/api/*` 路由
- 没有服务端 actions
- 没有运行时 OG 图片生成

这些能力要么搬到构建期，要么删掉。
