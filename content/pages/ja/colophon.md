---
title: このサイトの作り
slug: colophon
description: 技術スタック、ディレクトリ構成、ビルド手順
order: 2
nav: false
---

**この成果物そのもの**についての説明です。

## 技術スタック

| 層 | 選択 |
| --- | --- |
| フレームワーク | Next.js App Router（`output: 'export'`） |
| スタイル | Tailwind CSS v4 + Yohaku デザイントークン |
| 内容 | Markdown + YAML frontmatter |
| レンダリング | ビルド時の unified / remark / rehype |
| コードハイライト | Shiki（ビルド時、デュアルテーマ） |
| 配信 | 任意の静的ホスティング（`out/` ディレクトリ） |

## ビルド

```bash
git submodule update --init --recursive
pnpm install
pnpm build
```

出力構成：

```text
out/
  index.html            # 既定の言語へリダイレクト
  zh/ en/ ja/ ko/ zh-TW/
  feed.xml
  sitemap.xml
  robots.txt
  llms.txt
  _next/static/...      # セルフホストの JS / CSS / フォント
```

## ないもの

- `middleware.ts` はありません
- `/api/*` ルートはありません
- サーバーアクションはありません
- 実行時の OG 画像生成はありません

これらの機能はビルド時に移すか、削除しました。
