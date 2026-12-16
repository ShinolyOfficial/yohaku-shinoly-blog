---
title: How this site is built
slug: colophon
description: Stack, directory layout and build pipeline
order: 2
nav: false
---

A note about **this artefact itself**.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js App Router (`output: 'export'`) |
| Styles | Tailwind CSS v4 + Yohaku design tokens |
| Content | Markdown + YAML frontmatter |
| Rendering | unified / remark / rehype at build time |
| Highlighting | Shiki (build time, dual theme) |
| Hosting | any static host (the `out/` directory) |

## Build

```bash
git submodule update --init --recursive
pnpm install
pnpm build
```

Output layout:

```text
out/
  index.html            # redirects to the default locale
  zh/ en/ ja/ ko/ zh-TW/
  feed.xml
  sitemap.xml
  robots.txt
  llms.txt
  _next/static/...      # self-hosted JS / CSS / fonts
```

## What is missing

- no `middleware.ts`
- no `/api/*` routes
- no server actions
- no runtime OG image generation

Those capabilities either moved to build time or were removed.
