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

/* ---------- 手记 notes ---------- */

export interface NoteFrontmatter {
  title: string
  /** 默认取文件名 */
  slug?: string
  /** ISO 日期 */
  date: string
  updated?: string
  /** 心情 / 天气，展示在列表与详情元信息里 */
  mood?: string
  weather?: string
  /** 收束的主题，例如「写作」 */
  topic?: string
  cover?: string
  summary?: string
  /** 标记为「值得回看」，列表与时间线上加书签 */
  bookmark?: boolean
  draft?: boolean
}

export interface NoteMeta {
  slug: string
  /** 展示用编号（按时间正序生成，如 001） */
  nid: string
  title: string
  date: string
  updated: string
  summary: string
  cover?: string
  mood?: string
  weather?: string
  topic?: string
  bookmark: boolean
  locale: string
}

export interface Note extends NoteMeta {
  markdown: string
  html: string
  headings: TocHeading[]
}

/* ---------- 一言 says ---------- */

export interface SayItem {
  id: string
  /** ISO 日期 */
  date: string
  /** 纯文本；换行用 \n */
  content: string
  /** public/ 下的图片路径 */
  images?: string[]
  /** 出处 / 地点等附加说明 */
  source?: string
}

/* ---------- 项目 projects ---------- */

export interface ProjectFrontmatter {
  name: string
  /** 默认取文件名 */
  slug?: string
  /** ISO 日期 */
  date: string
  /** 进行中 / 已完成 / 归档 */
  status?: string
  /** 线上地址 */
  url?: string
  /** 源码地址 */
  repo?: string
  tags?: string[]
  /** 列表页的一句话说明，缺省从正文首段截取 */
  description?: string
  order?: number
  draft?: boolean
}

export interface ProjectMeta {
  slug: string
  name: string
  date: string
  status?: string
  url?: string
  repo?: string
  tags: string[]
  description: string
  order: number
  locale: string
}

export interface Project extends ProjectMeta {
  markdown: string
  html: string
  headings: TocHeading[]
}

/* ---------- 友链 friends ---------- */

export interface FriendLink {
  name: string
  href: string
  description?: string
  avatar?: string
}

export interface FriendGroup {
  name: string
  description?: string
  links: FriendLink[]
}

export interface FriendsConfig {
  /** 友链申请说明（Markdown），可省 */
  apply?: string
  groups: FriendGroup[]
}

/* ---------- 思考 thinking ---------- */

export interface ThinkingItem {
  id: string
  /** ISO 日期 */
  date: string
  /** Markdown 正文 */
  content: string
  /** public/ 下的图片路径 */
  images?: string[]
  tags?: string[]
}

export interface ThinkingEntry extends ThinkingItem {
  /** 构建期渲染好的 HTML */
  html: string
}

/* ---------- 技能 skills ---------- */

export interface SkillFrontmatter {
  name: string
  /** 默认取文件名 */
  slug?: string
  description?: string
  order?: number
  draft?: boolean
}

export interface SkillMeta {
  slug: string
  name: string
  description?: string
  order: number
}

export interface Skill extends SkillMeta {
  /** 原始 Markdown，供「复制提示词」使用 */
  markdown: string
  html: string
  headings: TocHeading[]
}

/* ---------- 搜索 ---------- */

export type SearchDocType = 'post' | 'note' | 'page'

export interface SearchDoc {
  id: string
  type: SearchDocType
  title: string
  /** 文章显示分类名；手记 / 页面由前端按类型取文案 */
  subtitle?: string
  /** 站内路径（不含语言前缀） */
  href: string
  /** 纯文本正文，供客户端匹配与摘要 */
  text: string
}

/* ---------- 时间线 ---------- */

export type TimelineEntryType = 'post' | 'note' | 'say'

export interface TimelineEntry {
  id: string
  type: TimelineEntryType
  title: string
  /** 站内绝对路径（不含语言前缀）；一言没有详情页，缺省 */
  href?: string
  date: string
  meta?: string[]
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
