import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

import { cache } from 'react'

import { defaultLocale, locales } from '~/i18n/config'

import {
  countWords,
  parseFrontmatter,
  readingTimeOf,
  renderMarkdown,
  toPlainSummary,
} from './markdown'
import type {
  Category,
  CategoryMeta,
  CommentsConfig,
  NavItem,
  Page,
  PageFrontmatter,
  PageMeta,
  Post,
  PostFrontmatter,
  SiteConfig,
  TagInfo,
  ThemeConfig,
} from './types'

export const CONTENT_DIR =
  process.env.CONTENT_DIR ?? path.resolve(process.cwd(), '../../content')

const readJson = <T,>(file: string, fallback: T): T => {
  const full = path.join(CONTENT_DIR, file)
  if (!existsSync(full)) return fallback
  return JSON.parse(readFileSync(full, 'utf8')) as T
}

export const getSiteConfig = cache((): SiteConfig =>
  readJson<SiteConfig>('site.json', {
    title: 'Yohaku',
    description: '',
    url: 'http://localhost:2323',
    author: { name: 'Yohaku' },
  }),
)

export const getThemeConfig = cache((): ThemeConfig =>
  readJson<ThemeConfig>('theme.json', {}),
)

export const getNavigation = cache((): NavItem[] =>
  readJson<NavItem[]>('navigation.json', []),
)

export const getCommentsConfig = cache((): CommentsConfig =>
  readJson<CommentsConfig>('comments.json', {
    enable: false,
    provider: 'none',
  }),
)

export const getCategoryMeta = cache((): CategoryMeta[] =>
  readJson<CategoryMeta[]>('categories.json', []),
)

const readMarkdownFiles = (dir: string) => {
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((name) => name.endsWith('.md'))
    .map((name) => ({ name, full: path.join(dir, name) }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

const slugOf = (fileName: string) => fileName.replace(/\.md$/, '')

const byDateDesc = (a: { date: string }, b: { date: string }) =>
  new Date(b.date).getTime() - new Date(a.date).getTime()

const isPublished = (data: { draft?: boolean }) =>
  data.draft !== true || process.env.INCLUDE_DRAFTS === '1'

/**
 * 语言回退：先取默认语言的文档，再用当前语言的同名文档覆盖。
 * 因此只需维护一份主语言内容，翻译按需增量添加。
 */
const gatherLocalized = (
  baseDir: string,
  locale: string,
): { name: string; full: string }[] => {
  const base = readMarkdownFiles(baseDir)
  if (locale === defaultLocale) return base

  const localized = new Map(
    readMarkdownFiles(path.join(baseDir, locale)).map((file) => [
      slugOf(file.name),
      file,
    ]),
  )

  return base.map((file) => localized.get(slugOf(file.name)) ?? file)
}

const buildPost = async (
  file: { name: string; full: string },
  locale: string,
): Promise<Post | null> => {
  const raw = readFileSync(file.full, 'utf8')
  const { data, content } = parseFrontmatter(raw)
  const frontmatter = data as unknown as PostFrontmatter
  if (!isPublished(frontmatter)) return null
  const slug = frontmatter.slug ?? slugOf(file.name)
  const wordCount = countWords(content)
  const { html, headings } = await renderMarkdown(content)

  return {
    slug,
    title: frontmatter.title,
    category: frontmatter.category,
    tags: frontmatter.tags ?? [],
    date: new Date(frontmatter.date).toISOString(),
    updated: new Date(frontmatter.updated ?? frontmatter.date).toISOString(),
    summary: frontmatter.summary ?? toPlainSummary(content),
    cover: frontmatter.cover,
    pinned: frontmatter.pinned === true,
    keywords: frontmatter.keywords,
    locale,
    wordCount,
    readingTimeMinutes: readingTimeOf(wordCount),
    markdown: content,
    html,
    headings,
  }
}

const loadPosts = cache(async (locale: string): Promise<Post[]> => {
  const files = gatherLocalized(path.join(CONTENT_DIR, 'posts'), locale)
  const posts = await Promise.all(files.map((file) => buildPost(file, locale)))

  return posts
    .filter((post): post is Post => Boolean(post?.title))
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return byDateDesc(a, b)
    })
})

export const getPosts = (locale: string) => loadPosts(locale)

export const getPostsByCategory = async (locale: string, category: string) =>
  (await loadPosts(locale)).filter((post) => post.category === category)

export const getPost = async (
  locale: string,
  category: string,
  slug: string,
): Promise<Post | undefined> =>
  (await loadPosts(locale)).find(
    (post) => post.category === category && post.slug === slug,
  )

export const getCategories = cache(async (locale: string): Promise<Category[]> => {
  const posts = await loadPosts(locale)
  const meta = getCategoryMeta()
  const counts = new Map<string, number>()
  for (const post of posts) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1)
  }

  const slugs = new Set([...counts.keys(), ...meta.map((item) => item.slug)])

  return [...slugs]
    .map((slug) => {
      const info = meta.find((item) => item.slug === slug)
      return {
        slug,
        name: info?.name ?? slug,
        description: info?.description,
        order: info?.order ?? Number.MAX_SAFE_INTEGER,
        count: counts.get(slug) ?? 0,
      }
    })
    .filter((category) => category.count > 0)
    .sort((a, b) => (a.order === b.order ? b.count - a.count : a.order - b.order))
})

export const getCategory = async (
  locale: string,
  slug: string,
): Promise<Category | undefined> =>
  (await getCategories(locale)).find((category) => category.slug === slug)

export const getTags = cache(async (locale: string): Promise<TagInfo[]> => {
  const posts = await loadPosts(locale)
  const tags = new Map<string, TagInfo>()

  for (const post of posts) {
    for (const tag of post.tags) {
      const item = tags.get(tag) ?? { name: tag, count: 0, categories: [] }
      item.count += 1
      if (!item.categories.includes(post.category)) {
        item.categories.push(post.category)
      }
      tags.set(tag, item)
    }
  }

  return [...tags.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  )
})

const buildPage = async (
  file: { name: string; full: string },
  locale: string,
): Promise<Page> => {
  const raw = readFileSync(file.full, 'utf8')
  const { data, content } = parseFrontmatter(raw)
  const frontmatter = data as unknown as PageFrontmatter
  const { html, headings } = await renderMarkdown(content)

  return {
    slug: frontmatter.slug ?? slugOf(file.name),
    title: frontmatter.title,
    description: frontmatter.description,
    order: frontmatter.order ?? Number.MAX_SAFE_INTEGER,
    nav: frontmatter.nav === true,
    locale,
    updated: frontmatter.updated
      ? new Date(frontmatter.updated).toISOString()
      : undefined,
    markdown: content,
    html,
    headings,
  }
}

const loadPages = cache(async (locale: string): Promise<Page[]> => {
  const files = gatherLocalized(path.join(CONTENT_DIR, 'pages'), locale)
  const pages = await Promise.all(files.map((file) => buildPage(file, locale)))
  return pages.filter((page) => page.title).sort((a, b) => a.order - b.order)
})

export const getPages = (locale: string) => loadPages(locale)

export const getPage = async (
  locale: string,
  slug: string,
): Promise<Page | undefined> =>
  (await loadPages(locale)).find((page) => page.slug === slug)

/** 所有博客路由的静态参数组合（含非默认语言的回退内容）。 */
export const getAllRouteParams = async () => {
  const perLocale = await Promise.all(
    locales.map(async (locale) => ({
      locale,
      posts: await getPosts(locale),
      pages: await getPages(locale),
      categories: await getCategories(locale),
      tags: await getTags(locale),
    })),
  )

  return perLocale
}

/** 仅供构建期使用的鼓包检查：确认 content/ 目录存在。 */
export const assertContentDir = () => {
  if (!existsSync(CONTENT_DIR) || !statSync(CONTENT_DIR).isDirectory()) {
    throw new Error(
      `内容目录不存在：${CONTENT_DIR}。请确认仓库根目录下的 content/ 已存在，或用 CONTENT_DIR 指定。`,
    )
  }
}

export type { PageMeta }
