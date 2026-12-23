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
  FriendsConfig,
  NavItem,
  Note,
  NoteFrontmatter,
  NoteMeta,
  Page,
  PageFrontmatter,
  PageMeta,
  Post,
  PostFrontmatter,
  Project,
  ProjectFrontmatter,
  ProjectMeta,
  SayItem,
  SiteConfig,
  Skill,
  SkillFrontmatter,
  TagInfo,
  ThemeConfig,
  ThinkingEntry,
  ThinkingItem,
  TimelineEntry,
} from './types'

export const CONTENT_DIR =
  process.env.CONTENT_DIR ?? path.resolve(process.cwd(), '../../content')

const readJson = <T,>(file: string, fallback: T): T => {
  const full = path.join(CONTENT_DIR, file)
  if (!existsSync(full)) return fallback
  return JSON.parse(readFileSync(full, 'utf8')) as T
}

const readOptionalJson = <T,>(file: string): T | undefined => {
  const full = path.join(CONTENT_DIR, file)
  if (!existsSync(full)) return undefined
  return JSON.parse(readFileSync(full, 'utf8')) as T
}

/**
 * 站点元信息：默认语言写在 site.json，某语言的差异写在 site.<locale>.json，
 * 只覆盖出现的字段（作者对象按字段合并）。
 */
export const getSiteConfig = cache((locale: string = defaultLocale): SiteConfig => {
  const base = readJson<SiteConfig>('site.json', {
    title: 'Yohaku',
    description: '',
    url: 'http://localhost:2323',
    author: { name: 'Yohaku' },
  })
  const override =
    locale === defaultLocale
      ? undefined
      : readOptionalJson<Partial<SiteConfig>>(`site.${locale}.json`)

  if (!override) return base

  return {
    ...base,
    ...override,
    keywords: override.keywords ?? base.keywords,
    author: { ...base.author, ...override.author },
    hero: override.hero ?? base.hero,
  }
})

/** 主题与页脚：theme.<locale>.json 只覆盖译好的页脚分区，强调色等保持全局一致。 */
export const getThemeConfig = cache((locale: string = defaultLocale): ThemeConfig => {
  const base = readJson<ThemeConfig>('theme.json', {})
  const override =
    locale === defaultLocale
      ? undefined
      : readOptionalJson<Partial<ThemeConfig>>(`theme.${locale}.json`)

  if (!override) return base

  return {
    ...base,
    ...override,
    footerSections: override.footerSections ?? base.footerSections,
  }
})

/**
 * 页头导航：默认语言写在 navigation.json，某语言写在 navigation.<locale>.json。
 * 语言文件存在即整体替换，避免逐条合并带来的顺序歧义。
 */
export const getNavigation = cache((locale: string = defaultLocale): NavItem[] => {
  const items =
    (locale === defaultLocale
      ? undefined
      : readOptionalJson<NavItem[]>(`navigation.${locale}.json`)) ??
    readJson<NavItem[]>('navigation.json', [])

  return items.filter((item) => !item.locales || item.locales.includes(locale))
})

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

/* ---------- 手记 ---------- */

const buildNote = async (
  file: { name: string; full: string },
  locale: string,
): Promise<Note | null> => {
  const raw = readFileSync(file.full, 'utf8')
  const { data, content } = parseFrontmatter(raw)
  const frontmatter = data as unknown as NoteFrontmatter
  if (!isPublished(frontmatter)) return null
  const { html, headings } = await renderMarkdown(content)

  return {
    slug: frontmatter.slug ?? slugOf(file.name),
    // 编号在排序后统一分配
    nid: '',
    title: frontmatter.title,
    date: new Date(frontmatter.date).toISOString(),
    updated: new Date(frontmatter.updated ?? frontmatter.date).toISOString(),
    summary: frontmatter.summary ?? toPlainSummary(content),
    cover: frontmatter.cover,
    mood: frontmatter.mood,
    weather: frontmatter.weather,
    topic: frontmatter.topic,
    bookmark: frontmatter.bookmark === true,
    locale,
    markdown: content,
    html,
    headings,
  }
}

/** 手记按时间正序编号（001 起），列表按时间倒序展示。 */
const loadNotes = cache(async (locale: string): Promise<Note[]> => {
  const files = gatherLocalized(path.join(CONTENT_DIR, 'notes'), locale)
  const notes = (await Promise.all(files.map((file) => buildNote(file, locale))))
    .filter((note): note is Note => Boolean(note?.title))
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))
    .map((note, index) => ({
      ...note,
      nid: String(index + 1).padStart(3, '0'),
    }))

  return notes.reverse()
})

export const getNotes = (locale: string) => loadNotes(locale)

/** 列表页只需要元信息：不把渲染好的 HTML 一起塞进客户端 props。 */
const pickNoteMeta = (note: Note): NoteMeta => ({
  slug: note.slug,
  nid: note.nid,
  title: note.title,
  date: note.date,
  updated: note.updated,
  summary: note.summary,
  cover: note.cover,
  mood: note.mood,
  weather: note.weather,
  topic: note.topic,
  bookmark: note.bookmark,
  locale: note.locale,
})

export const getNoteList = async (locale: string): Promise<NoteMeta[]> =>
  (await loadNotes(locale)).map(pickNoteMeta)

export const getNote = async (
  locale: string,
  slug: string,
): Promise<Note | undefined> =>
  (await loadNotes(locale)).find((note) => note.slug === slug)

/* ---------- 一言 ---------- */

export const getSays = cache((): SayItem[] =>
  readJson<SayItem[]>('says.json', []).sort(byDateDesc),
)

/* ---------- 项目 ---------- */

const buildProject = async (
  file: { name: string; full: string },
  locale: string,
): Promise<Project | null> => {
  const raw = readFileSync(file.full, 'utf8')
  const { data, content } = parseFrontmatter(raw)
  const frontmatter = data as unknown as ProjectFrontmatter
  if (!isPublished(frontmatter)) return null
  const { html, headings } = await renderMarkdown(content)

  return {
    slug: frontmatter.slug ?? slugOf(file.name),
    name: frontmatter.name,
    date: new Date(frontmatter.date).toISOString(),
    status: frontmatter.status,
    url: frontmatter.url,
    repo: frontmatter.repo,
    tags: frontmatter.tags ?? [],
    description: frontmatter.description ?? toPlainSummary(content),
    order: frontmatter.order ?? Number.MAX_SAFE_INTEGER,
    locale,
    markdown: content,
    html,
    headings,
  }
}

const loadProjects = cache(async (locale: string): Promise<Project[]> => {
  const files = gatherLocalized(path.join(CONTENT_DIR, 'projects'), locale)
  const projects = await Promise.all(
    files.map((file) => buildProject(file, locale)),
  )

  return projects
    .filter((project): project is Project => Boolean(project?.name))
    .sort((a, b) =>
      a.order === b.order ? byDateDesc(a, b) : a.order - b.order,
    )
})

export const getProjects = (locale: string) => loadProjects(locale)

const pickProjectMeta = (project: Project): ProjectMeta => ({
  slug: project.slug,
  name: project.name,
  date: project.date,
  status: project.status,
  url: project.url,
  repo: project.repo,
  tags: project.tags,
  description: project.description,
  order: project.order,
  locale: project.locale,
})

export const getProjectList = async (locale: string): Promise<ProjectMeta[]> =>
  (await loadProjects(locale)).map(pickProjectMeta)

export const getProject = async (
  locale: string,
  slug: string,
): Promise<Project | undefined> =>
  (await loadProjects(locale)).find((project) => project.slug === slug)

/* ---------- 思考 ---------- */

/** 思考是短片段，不区分语言，正文构建期就渲染成 HTML 交给客户端列表。 */
const loadThinking = cache(async (): Promise<ThinkingEntry[]> => {
  const items = readJson<ThinkingItem[]>('thinking.json', [])
  const entries = await Promise.all(
    items
      .filter((item) => item.id && item.content)
      .map(async (item) => ({
        ...item,
        html: (await renderMarkdown(item.content)).html,
      })),
  )

  return entries.sort(byDateDesc)
})

export const getThinking = () => loadThinking()

/* ---------- 技能 ---------- */

const buildSkill = async (file: { name: string; full: string }): Promise<Skill | null> => {
  const raw = readFileSync(file.full, 'utf8')
  const { data, content } = parseFrontmatter(raw)
  const frontmatter = data as unknown as SkillFrontmatter
  if (!isPublished(frontmatter) || !frontmatter.name) return null
  const { html, headings } = await renderMarkdown(content)

  return {
    slug: frontmatter.slug ?? slugOf(file.name),
    name: frontmatter.name,
    description: frontmatter.description,
    order: frontmatter.order ?? Number.MAX_SAFE_INTEGER,
    markdown: content,
    html,
    headings,
  }
}

/** 技能不翻译：同一份 Markdown 在 5 种语言下内容一致。 */
const loadSkills = cache(async (): Promise<Skill[]> => {
  const files = readMarkdownFiles(path.join(CONTENT_DIR, 'skills'))
  const skills = await Promise.all(files.map((file) => buildSkill(file)))

  return skills
    .filter((skill): skill is Skill => Boolean(skill))
    .sort((a, b) => (a.order === b.order ? a.name.localeCompare(b.name) : a.order - b.order))
})

export const getSkills = () => loadSkills()

export const getSkill = async (slug: string): Promise<Skill | undefined> =>
  (await loadSkills()).find((skill) => skill.slug === slug)

/* ---------- 友链 ---------- */

export const getFriends = cache((): FriendsConfig =>
  readJson<FriendsConfig>('friends.json', { groups: [] }),
)

/* ---------- 时间线 ---------- */

/** 构建期聚合文章、手记、一言，客户端只做类型筛选与分组。 */
export const getTimeline = cache(async (locale: string): Promise<TimelineEntry[]> => {
  const [posts, notes, categories] = await Promise.all([
    loadPosts(locale),
    loadNotes(locale),
    getCategories(locale),
  ])
  const categoryName = new Map(categories.map((item) => [item.slug, item.name]))

  const entries: TimelineEntry[] = [
    ...posts.map((post) => ({
      id: `post-${post.category}-${post.slug}`,
      type: 'post' as const,
      title: post.title,
      href: `/posts/${post.category}/${post.slug}`,
      date: post.date,
      meta: [categoryName.get(post.category) ?? post.category],
    })),
    ...notes.map((note) => ({
      id: `note-${note.slug}`,
      type: 'note' as const,
      title: note.title,
      href: `/notes/${note.slug}`,
      date: note.date,
      meta: [note.topic, note.mood, note.weather].filter(
        (item): item is string => Boolean(item),
      ),
    })),
    ...getSays().map((say) => ({
      id: `say-${say.id}`,
      type: 'say' as const,
      title: say.content.replace(/\s+/g, ' ').trim(),
      date: say.date,
      meta: say.source ? [say.source] : [],
    })),
  ]

  return entries.sort(byDateDesc)
})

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
