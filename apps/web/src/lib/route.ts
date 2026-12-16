import type { PostMeta } from './content/types'

/**
 * 路径构造集中在这里，页面与组件都只依赖这些函数，
 * 避免各处手拼 URL 后又忘了语言前缀（前缀由 next-intl 的 Link 处理）。
 */
export const routes = {
  home: '/',
  posts: '/posts',
  post: (post: Pick<PostMeta, 'category' | 'slug'>) =>
    `/posts/${post.category}/${post.slug}`,
  categories: '/categories',
  category: (slug: string) => `/categories/${slug}`,
  tags: '/tags',
  tag: (name: string) => `/tags/${encodeURIComponent(name)}`,
  page: (slug: string) => `/${slug}`,
  notes: '/notes',
  note: (slug: string) => `/notes/${slug}`,
  says: '/says',
  timeline: '/timeline',
  archives: '/archive',
  friends: '/friends',
  projects: '/projects',
  project: (slug: string) => `/projects/${slug}`,
} as const

export const isExternal = (href: string) => /^https?:\/\//.test(href)
