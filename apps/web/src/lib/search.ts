import {
  getCategories,
  getNotes,
  getPages,
  getPosts,
} from './content/loader'
import { toPlainSummary } from './content/markdown'
import type { SearchDoc } from './content/types'

/** 索引里的正文长度上限：够搜到中段，又不至于把搜索页撑爆。 */
const MAX_TEXT = 20000

/**
 * 构建期搜索索引：文章 + 手记 + 独立页面，与源站的搜索范围一致。
 * 索引随搜索页的 HTML 一起注入，客户端匹配，运行时不请求任何接口。
 */
export const buildSearchIndex = async (locale: string): Promise<SearchDoc[]> => {
  const [posts, notes, pages, categories] = await Promise.all([
    getPosts(locale),
    getNotes(locale),
    getPages(locale),
    getCategories(locale),
  ])
  const categoryName = new Map(categories.map((item) => [item.slug, item.name]))

  return [
    ...posts.map((post) => ({
      id: `post-${post.category}-${post.slug}`,
      type: 'post' as const,
      title: post.title,
      subtitle: categoryName.get(post.category) ?? post.category,
      href: `/posts/${post.category}/${post.slug}`,
      text: `${post.summary} ${toPlainSummary(post.markdown, MAX_TEXT)}`,
    })),
    ...notes.map((note) => ({
      id: `note-${note.slug}`,
      type: 'note' as const,
      title: note.title,
      href: `/notes/${note.slug}`,
      text: `${note.summary} ${toPlainSummary(note.markdown, MAX_TEXT)}`,
    })),
    ...pages.map((page) => ({
      id: `page-${page.slug}`,
      type: 'page' as const,
      title: page.title,
      href: `/${page.slug}`,
      text: `${page.description ?? ''} ${toPlainSummary(page.markdown, MAX_TEXT)}`,
    })),
  ]
}
