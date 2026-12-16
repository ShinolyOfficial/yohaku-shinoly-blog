/** 内容模型：仓库内 Markdown + JSON 是唯一内容源，构建期读取。 */

export interface SocialLink {
  label: string
  href: string
}

export interface SiteAuthor {
  name: string
  avatar?: string
  bio?: string
  social?: SocialLink[]
}

export interface SiteConfig {
  /** 站点标题，用于 <title>、页头、RSS */
  title: string
  /** 站点副标题 / 描述 */
  description: string
  /** 生产站点绝对地址，用于 canonical、sitemap、RSS（无尾斜杠） */
  url: string
  keywords?: string[]
  author: SiteAuthor
  /** 页脚 motto */
  motto?: string
  /** 备案信息，可选 */
  icp?: { text: string; link: string }
  /** 首页 hero 文案 */
  hero?: { title: string; subtitle?: string }
}

export interface NavItem {
  title: string
  href: string
  external?: boolean
  /** 仅在指定语言下展示；缺省表示全部语言 */
  locales?: string[]
}

export interface FooterSection {
  name: string
  links: { name: string; href: string; external?: boolean }[]
}

export interface ThemeConfig {
  /** 主题强调色（OKLCH / HEX 均可，写入 --color-accent） */
  accent?: string
  /** 页脚链接分区；缺省时用内置默认分区 */
  footerSections?: FooterSection[]
  /** 页脚版权起始年份 */
  copyrightSince?: string
}

export type CommentProvider = 'none' | 'giscus' | 'twikoo'

export interface CommentsConfig {
  /** 默认关闭；开启后才注入评论脚本 */
  enable: boolean
  provider: CommentProvider
  giscus?: {
    repo: string
    repoId: string
    category: string
    categoryId: string
    mapping?: string
    strict?: string
    reactionsEnabled?: string
    inputPosition?: string
    theme?: string
    themeDark?: string
  }
  twikoo?: {
    /** twikoo 后端地址；`/twikoo` 表示使用随仓库自托管的函数入口 */
    envId: string
    lang?: string
  }
}

export interface CategoryMeta {
  slug: string
  name: string
  description?: string
  order?: number
}

export interface PostFrontmatter {
  title: string
  /** 默认取文件名 */
  slug?: string
  /** 分类 slug，对应 content/categories.json */
  category: string
  tags?: string[]
  /** ISO 日期 */
  date: string
  updated?: string
  summary?: string
  cover?: string
  pinned?: boolean
  draft?: boolean
  /** 是否允许评论；缺省跟随全局开关 */
  comments?: boolean
  keywords?: string[]
}

export interface PostMeta {
  slug: string
  title: string
  category: string
  tags: string[]
  date: string
  updated: string
  summary: string
  cover?: string
  pinned: boolean
  keywords?: string[]
  locale: string
  readingTimeMinutes: number
  wordCount: number
}

export interface Post extends PostMeta {
  /** 原始 Markdown 正文（已剔除 frontmatter） */
  markdown: string
  /** 构建期渲染好的 HTML */
  html: string
  headings: TocHeading[]
}

export interface TocHeading {
  depth: number
  text: string
  id: string
}

export interface PageFrontmatter {
  title: string
  slug?: string
  description?: string
  order?: number
  /** 是否出现在页头导航的「独立页面」下拉里 */
  nav?: boolean
  updated?: string
}

export interface PageMeta {
  slug: string
  title: string
  description?: string
  order: number
  nav: boolean
  locale: string
  updated?: string
}

export interface Page extends PageMeta {
  markdown: string
  html: string
  headings: TocHeading[]
}

export interface Category extends CategoryMeta {
  count: number
}

export interface TagInfo {
  name: string
  count: number
  /** 文章所属分类去重列表 */
  categories: string[]
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  size: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}
