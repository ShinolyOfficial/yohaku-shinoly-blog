# yohaku-shinoly-blog

把 [yohaku-space](https://github.com/Innei/Yohaku) 的 Web 站改造成**纯静态博客**的产物仓库。

- 视觉与页面结构沿用 yohaku（设计令牌、纸感、排版、页头页脚），不另做一套外观
- 内容源是仓库内的 Markdown + JSON，构建期一次性渲染，线上零后端
- 产物是 `apps/web/out/`，可直接丢到任何静态托管

## 快速开始

```bash
git submodule update --init --recursive   # 设计令牌来自 yohaku-oss 子模块
pnpm install
pnpm dev                                  # http://localhost:2323
pnpm admin                                # 本地写作后台 http://127.0.0.1:2333
pnpm build                                # 静态导出 → apps/web/out
pnpm preview                              # 本地预览 out/（http://localhost:4173）
```

需要 Node.js ≥ 22 与 pnpm。

## 目录结构

```text
content/                  # 唯一内容源
  site.json               # 站点元信息（标题 / 描述 / url / 作者 / 社交）
  site.<locale>.json      # 某语言的站点标题与文案覆盖（可选）
  navigation.json         # 页头导航
  navigation.<locale>.json# 某语言的导航（可选，整体替换）
  theme.json              # 强调色、页脚链接分区、版权起始年
  comments.json           # 评论（默认关闭，giscus / twikoo 可切换）
  categories.json         # 分类元信息（slug / 名称 / 描述 / 排序）
  friends.json            # 友链：按分组组织
  says.json               # 一言：短句数组
  thinking.json           # 思考：短片段数组
  skills/*.md             # 技能：写给 AI 的说明（含 frontmatter）
  posts/*.md              # 文章：Markdown + frontmatter
  notes/*.md              # 手记：Markdown + frontmatter
  projects/*.md           # 项目：Markdown + frontmatter
  pages/*.md              # 独立页面（/about、/colophon …）
apps/web/                 # Next.js App Router（output: 'export'）
  src/lib/content/        # 内容加载 + 构建期 Markdown 渲染
  src/app/[locale]/       # 所有页面（构建期 5 份，默认语言那份提到根目录）
  src/app/*/route.ts      # feed.xml / sitemap.xml / robots.txt / llms.txt
  scripts/admin/          # 本地写作后台（只在本地跑，不进构建产物）
  public/fonts/           # 自托管字体（Yohaku Sans / MiSans / KoPub）
scripts/                  # 静态导出收尾与本地预览
yohaku-oss/               # 子模块，只用 design-system/tokens.css
```

## 内容模型

### 文章 `content/posts/<file>.md`

```yaml
---
title: 标题                        # 必填
slug: custom-slug                  # 可选，默认取文件名
category: tech                     # 必填，对应 categories.json 的 slug
tags: [Next.js, 静态站点]          # 可选
date: 2026-12-10T21:00:00+08:00    # 必填，ISO 时间
updated: 2026-12-14T10:20:00+08:00 # 可选
summary: 列表页与 meta 用的摘要     # 可选，缺省从正文首段截取
cover: /images/covers/x.svg        # 可选，public/ 下的绝对路径
pinned: true                       # 可选，置顶
draft: true                        # 可选，构建时跳过（INCLUDE_DRAFTS=1 可强制包含）
keywords: [..]                     # 可选，SEO
---

正文使用 Markdown（GFM：表格、任务列表、删除线）。
```

路由由 `category + slug` 决定：`/<locale>/posts/<category>/<slug>/`。

### 独立页面 `content/pages/<file>.md`

```yaml
---
title: 关于
slug: about          # 可选，默认取文件名；路由为 /<locale>/about/
description: 副标题
order: 1             # 页脚 / 导航排序
nav: true            # 出现在页头导航末尾
updated: 2026-12-01
---
```

> 页面 slug 会占用 `/<locale>/<slug>`，不要与 `posts`、`notes`、`says`、`timeline`、
> `friends`、`projects`、`archive`、`categories`、`tags` 重名。

### 手记 `content/notes/<file>.md`

```yaml
---
title: 冬日午后的光            # 必填
slug: winter-light             # 可选，默认取文件名；路由为 /<locale>/notes/<slug>/
date: 2026-12-14T15:40:00+08:00
updated: 2026-12-15T09:00:00+08:00  # 可选
topic: 生活                    # 可选，列表与详情里的主题标签
mood: 平静                     # 可选
weather: 晴                    # 可选
cover: /images/covers/x.svg    # 可选
summary: 列表页用的一句话摘要   # 可选，缺省从正文截取
bookmark: true                 # 可选，标记为值得回看
draft: true                    # 可选，构建时跳过
---
```

编号（`Letter №001`）按时间正序自动生成，列表按时间倒序、按年份分组，
客户端「加载更多」每次追加 6 条。

### 一言 `content/says.json`

```jsonc
[
  {
    "id": "2026-12-15-1",              // 唯一，用于 React key 与时间线 id
    "date": "2026-12-15T09:12:00+08:00",
    "content": "把待办事项删到只剩三件。", // 纯文本，换行用 \n
    "images": ["/images/x.png"],       // 可选，public/ 下的路径
    "source": "读书笔记"                // 可选，出处 / 地点
  }
]
```

列表按时间倒序，客户端「加载更多」每次追加 5 条；时间线里以纯文本条目出现（无详情页）。

### 思考 `content/thinking.json`

```jsonc
[
  {
    "id": "2026-12-21-1",                 // 唯一，同时作为页面内的锚点
    "date": "2026-12-21T22:41:00+08:00",
    "content": "Markdown 正文，可以分段、加粗、放链接",  // 构建期渲染成 HTML
    "images": ["/images/covers/x.svg"],    // 可选
    "tags": ["写作"]                        // 可选，显示在时间旁边
  }
]
```

列表按时间倒序，客户端「加载更多」每次追加 10 条。原站的发布框、点赞、评论都随登录一起去掉了，
这里只剩阅读；思考不翻译，5 种语言共用同一份内容。

### 技能 `content/skills/<file>.md`

```yaml
---
name: 改稿搭子            # 必填，详情页标题
slug: writing-review     # 可选，默认取文件名；路由为 /<locale>/skills/<slug>/
description: 一句话说明    # 可选
order: 1                 # 可选，列表排序
---
```

正文就是提示词本身：详情页有「复制提示词」按钮，并直链 `/skills/<slug>/SKILL.md`
（构建收尾时从 `content/skills/` 复制到产物里）。技能同样不翻译。

### 项目 `content/projects/<file>.md`

```yaml
---
name: yohaku-shinoly-blog  # 必填
slug: yohaku-shinoly-blog  # 可选，默认取文件名；路由为 /<locale>/projects/<slug>/
date: 2026-11-20T10:00:00+08:00
status: 进行中              # 可选，进行中 / 已完成 / 归档
url: https://blog.example.com   # 可选，线上地址
repo: https://github.com/...    # 可选，源码地址
tags: [Next.js, 静态站点]        # 可选
description: 列表页的一句话说明   # 可选，缺省从正文截取
order: 1                   # 可选，列表排序（小在前）
---
```

列表沿用源站的两列行式排版；每行都能点进详情页，正文就是 Markdown。

### 友链 `content/friends.json`

```jsonc
{
  "apply": "友链申请说明，Markdown 可省",   // 可选，渲染在页面底部
  "groups": [
    {
      "name": "长期往来",
      "description": "分组说明",           // 可选
      "links": [
        {
          "name": "纸间",
          "href": "https://example.com",
          "description": "一句话自述",      // 可选
          "avatar": "/images/x.svg"        // 可选，缺省用名字首字
        }
      ]
    }
  ]
}
```

### 时间线 / 归档

两者都不需要单独的数据文件，构建期从已有内容聚合：

- `/<locale>/timeline/`：文章 + 手记 + 一言按时间倒序，客户端按类型（全部 / 文章 / 手记 / 一言）筛选，
  再按年、月分组
- `/<locale>/archive/`：只聚合文章，按年份分组

### 多语言

- 默认语言（`zh`）不带前缀：`/`、`/posts/`；其余四种语言带前缀：`/zh-TW/`、`/en/`、`/ja/`、`/ko/`
- 构建时 5 种语言都产在 `out/zh/`、`out/en/` …；收尾脚本把 `out/zh/` 整棵树提到 `out/`
  根目录并删掉 `out/zh/`，因此产物里默认语言就在根路径，不需要 middleware 或跳转页
- 内容回退：默认语言放 `content/posts/*.md`，某语言的译文放 `content/posts/<locale>/*.md`，
  文件名相同的会覆盖默认语言版本；没有译文的文章回落到默认语言。`notes/`、`projects/`
  用同一套规则
- 导航与站点文案：`content/navigation.json`、`content/site.json` 是默认语言；
  `navigation.<locale>.json` 整体替换导航，`site.<locale>.json` 按字段覆盖标题、描述、
  motto、hero 与作者简介，`theme.<locale>.json` 覆盖页脚分区

### 评论 `content/comments.json`

```jsonc
{
  "enable": false,          // 默认关闭
  "provider": "twikoo",     // "none" | "giscus" | "twikoo"
  "twikoo": { "envId": "/twikoo", "lang": "zh-CN" },
  "giscus": { "repo": "...", "repoId": "...", "category": "...", "categoryId": "..." }
}
```

行为：默认不加载任何脚本；开启后滚动到视口才注入；离线或加载失败只显示一行提示，不影响正文。
Twikoo 脚本已本地化到 `apps/web/public/twikoo/twikoo.min.js`，不依赖 CDN。

## 本地写作后台

替代 mx-space 后台的最小实现：一个 Node 自带的 HTTP 服务 + 原生 DOM 前端，
直接读写仓库里的 `content/` 与 `apps/web/public/`，没有数据库、没有外部服务。

```bash
pnpm admin        # http://127.0.0.1:2333
# 换端口：ADMIN_PORT=2444 pnpm admin
```

- 端口固定 **2333**，只监听 `127.0.0.1`（局域网不可访问）
- 代码在 `apps/web/scripts/admin/`，不在 `src/` 里，**不会进入 `pnpm build` 的产物**
- `pnpm dev`（2323）、`pnpm preview`（4173）、`pnpm build` 都不受影响，可以同时开

### 能做什么

| 模块 | 说明 |
| --- | --- |
| 文章 / 手记 / 项目 / 独立页面 | Markdown 编辑器 + frontmatter 表单，左右分栏实时预览，与站点使用同一套 remark / rehype / shiki 管线 |
| 草稿与发布 | 「存草稿」写 `draft: true`（构建时跳过），「发布」写 `draft: false`；列表可只看草稿 / 只看已发布 |
| 多语言 | 语言下拉切换；非默认语言保存时写入 `content/<type>/<locale>/`，未翻译的内容会标「未翻译」，打开时提示「当前是默认语言原文」 |
| 一言 / 友链 | JSON 编辑器 + 结构预览（一言列表、友链分组卡片） |
| 站点 / 导航文案 | `site.json`、`navigation.json` 及其 `<locale>` 覆盖文件；打开非默认语言时用默认语言内容预填，保存后写入 `<name>.<locale>.json` |
| 图片 | 封面上传、正文插图；落到 `apps/web/public/images/uploads/`，返回 `/images/uploads/...` 的相对路径并插入正文 |
| 列表 | 按标题 / 文件名搜索，按草稿状态筛选，按日期倒序；当前打开的文件高亮 |
| 快捷键 | `Ctrl/Cmd + S` 保存 |

改变内容的完整流程：

```bash
pnpm admin        # 1. 在后台写、存草稿或发布
pnpm build        # 2. 重新生成 apps/web/out/
pnpm preview      # 3. 本地看构建结果（http://localhost:4173）
```

深链可直接打开某篇：`http://127.0.0.1:2333/#notes/2026-12-winter-light.md`
（`#<type>/<file>`，`#navigation` 这类只写类型则打开对应 JSON）。

### 约束

- 后台只做「写文件」，不做发布：保存后必须重新 `pnpm build` 才会更新站点
- 新建内容时文件名默认取 `slug`，其次取标题的 ASCII 形式；纯中文标题请手动填 slug
- 删除操作直接从磁盘移除文件（有二次确认），不会进回收站
- 图片只允许 `png/jpg/jpeg/svg/webp/gif/avif`，单文件 ≤ 8MB

## 静态化改造要点

| 项 | 处理 |
| --- | --- |
| 导出方式 | `output: 'export'`，产物 `apps/web/out/` |
| middleware | 删除；默认语言无前缀，靠收尾脚本把 `out/zh/` 提到根目录 |
| 运行时 OG 路由 | 删除（见「剩余待办」） |
| webhook / server action / healthz / 反代 | 全部移除 |
| 动态路由 | 每个 `[param]` 都有 `generateStaticParams`，并设 `dynamicParams = false` |
| 列表分页 / 排序 / 筛选 | 客户端完成，数据构建期注入 |
| 搜索 | 构建期生成索引随搜索页注入，客户端匹配；搜索页 `noindex` |
| RSS / sitemap / robots / llms.txt | 构建期由 `route.ts`（`force-static`）产出 |
| next/image | `images.unoptimized: true` |
| 字体 / 图标 / 脚本 | 全部自托管，产物无外部资源请求（评论模块除外） |
| 内容后端 | 无：`@mx-space/api-client`、`@mx-space/ws-client`、`better-auth` 均已移除 |

## 旧 mx-space 内容如何导入

旧站内容在 mx-core 里，需要先导出成 Markdown，再放进 `content/`。脚本按下面的映射写就行：

1. 从 mx-core 拉取文章列表：`GET {API_URL}/posts?size=100&page=n`，逐篇取 `GET {API_URL}/posts/{category}/{slug}?single=true`
2. `text` 字段若为 Markdown，直接写入正文；若为 Lexical JSON，先用 `@mx-space/editor`
   的 `lexicalToMarkdown`（或任意 Lexical → MD 转换器）转成 Markdown
3. frontmatter 映射：

   | mx-core 字段 | 本仓库字段 |
   | --- | --- |
   | `title` | `title` |
   | `slug` | `slug` |
   | `category.slug` | `category` |
   | `tags` | `tags` |
   | `createdAt` | `date` |
   | `modifiedAt` | `updated` |
   | `summary` | `summary` |
   | `meta.cover` | `cover` |
   | `pinAt` 非空 | `pinned: true` |

4. 分类写入 `content/categories.json`（`slug` / `name` / `description` / `order`）
5. 独立页面同理：`GET {API_URL}/pages/{slug}` → `content/pages/<slug>.md`
6. 图片：把 mx-core 的图床文件下载到 `apps/web/public/images/`，正文与 `cover` 里的
   绝对地址改成 `/images/...`
7. 跑 `pnpm build`，检查 `out/sitemap.xml` 里的条目数量与旧站一致

## 剩余待办

- **构建期 OG 图**：运行时 OG 路由已删除，目前只用文章封面 / 站点元信息做 `og:image`。
  要做每篇独立的 OG 图，需要引入 satori + 一款 TTF/OTF 中文字体（仓库里现在只有 woff2），
  再在构建期输出 PNG。
- **后台增强**：写作后台只做本地写文件，没有版本对比、批量发布与草稿预览站点；
  思考 / 技能 / 分类 / 主题 / 评论配置目前仍手改 JSON 或 Markdown。
- **评论后端**：前端已支持 giscus / twikoo 切换，但 Twikoo 的服务端函数需要自备部署。
- **回忆（照片）与 `/thinking/<id>` 单条详情**：源站有，这里没有对应内容源，未迁移；
  思考条目只有 `#id` 锚点。
- **旧站数据导入脚本**：映射表已写进本文，脚本尚未落地。
