import rehypeShiki from '@shikijs/rehype'
import matter from 'gray-matter'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { visit } from 'unist-util-visit'

import type { TocHeading } from './types'

const SHIKI_LANGS = [
  'bash',
  'css',
  'diff',
  'go',
  'html',
  'javascript',
  'json',
  'jsx',
  'markdown',
  'python',
  'rust',
  'shell',
  'sql',
  'text',
  'toml',
  'tsx',
  'typescript',
  'yaml',
]

let processor: ReturnType<typeof buildProcessor> | null = null

function buildProcessor() {
  return unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings as any, {
      behavior: 'append',
      properties: { className: ['heading-anchor'], ariaHidden: true, tabIndex: -1 },
      content: { type: 'text', value: '#' },
    })
    .use(rehypeShiki as any, {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      langs: SHIKI_LANGS,
      fallbackLanguage: 'text',
    })
    .use(rehypeStringify, { allowDangerousHtml: true })
}

/**
 * 构建期把 Markdown 渲染成 HTML。只在 Node 侧（构建/预渲染）调用，
 * 产物里不包含任何 Markdown 运行时。
 */
export const renderMarkdown = async (
  markdown: string,
): Promise<{ html: string; headings: TocHeading[] }> => {
  processor ??= buildProcessor()
  const tree = processor.parse(markdown)
  const mdast = await processor.run(tree)
  const html = processor.stringify(mdast)

  return { html: String(html), headings: collectHeadings(mdast) }
}

const collectHeadings = (tree: unknown): TocHeading[] => {
  const headings: TocHeading[] = []
  visit(tree as any, 'element', (node: any) => {
    const depth = Number.parseInt(String(node.tagName).slice(1), 10)
    if (!/^h[1-6]$/.test(node.tagName)) return
    const id = node.properties?.id
    if (!id) return
    headings.push({ depth, text: textOf(node), id: String(id) })
  })
  return headings
}

const textOf = (node: any): string => {
  if (typeof node.value === 'string') return node.value
  if (!node.children) return ''
  // 跳过自动生成的标题锚点（# 号），目录只取标题本身的文字
  if (node.properties?.className?.includes?.('heading-anchor')) return ''
  return node.children.map(textOf).join('')
}

/** 从正文提取纯文本摘要（去 frontmatter、代码块、图片语法）。 */
export const toPlainSummary = (markdown: string, maxLength = 140): string => {
  const text = markdown
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text
}

const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g

/** 中英混排的字数统计：CJK 按字计，拉丁按词计。 */
export const countWords = (markdown: string) => {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')

  const cjk = text.match(CJK_RE)?.length ?? 0
  const latin = text
    .replace(CJK_RE, ' ')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length

  return cjk + latin
}

export const readingTimeOf = (wordCount: number) =>
  Math.max(1, Math.round(wordCount / 400))

export interface ParsedDocument {
  data: Record<string, unknown>
  content: string
}

export const parseFrontmatter = (raw: string): ParsedDocument => {
  const { data, content } = matter(raw)
  return { data, content: content.trim() }
}
