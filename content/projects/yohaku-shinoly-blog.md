---
name: yohaku-shinoly-blog
slug: yohaku-shinoly-blog
date: 2026-11-20T10:00:00+08:00
status: 进行中
url: https://blog.example.com
repo: https://github.com/ShinolyOfficial/yohaku-shinoly-blog
tags: [Next.js, 静态站点, 博客]
description: 把 yohaku 的 Web 站改造成纯静态博客：内容来自仓库内的 Markdown 与 JSON，构建期一次渲染，线上零后端。
order: 1
---

这个仓库本身就是一次实验：一个依赖内容服务与鉴权的站点，能不能退回到**只有文件**的形态。

## 结构

- `content/` 是唯一内容源：文章、手记、一言、项目、友链、站点配置全是文件
- `apps/web` 是 Next.js 16 App Router，`output: 'export'` 直接产出静态目录
- 构建期完成 Markdown 渲染、RSS、sitemap、robots、llms.txt

## 取舍

放弃的东西也很明确：在线编辑、实时评论、阅读量统计。前两项交给了本地写作与第三方评论，
第三项干脆不要——没有数据，就没有维护数据的负担。
