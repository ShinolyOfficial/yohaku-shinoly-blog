import { defaultLocale } from '~/i18n/config'

import type { PostMeta } from './content/types'

/**
 * 语言前缀：默认语言挂在根路径（无前缀），其余语言挂在 /<locale>。
 * 静态导出下所有语言都在 `app/[locale]` 里构建，默认语言那棵树在收尾脚本里
 * 从 `out/zh/` 挪到 `out/` 根目录，因此这里算出来的路径与磁盘结构一致。
 */
export const pathPrefix = (locale: string) =>
  locale === defaultLocale ? '' : `/${locale}`

/** 站内绝对路径（canonical / sitemap / OG 用），带尾斜杠。 */
export const sitePath = (locale: string, href = '/') => {
  const clean = href.startsWith('/') ? href : `/${href}`
  const full = `${pathPrefix(locale)}${clean}`
  return full.endsWith('/') ? full : `${full}/`
}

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
  thinking: '/thinking',
  skills: '/skills',
  skill: (slug: string) => `/skills/${slug}`,
  search: '/search',
} as const

export const isExternal = (href: string) => /^https?:\/\//.test(href)
