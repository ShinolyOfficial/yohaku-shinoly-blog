#!/usr/bin/env node
/**
 * 本地写作后台（替代 mx-space 的后台）。
 *
 * - 只读写仓库内的 content/ 与 apps/web/public/，没有数据库、没有外部服务
 * - 只在本地运行（127.0.0.1），不参与 next build，静态产物里没有任何后台代码
 * - Markdown 预览复用站点的 unified / remark / rehype / shiki 管线，保证与构建一致
 *
 * 启动：pnpm admin（固定端口 2333）
 */
import { readFile, writeFile, readdir, mkdir, unlink, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import rehypeShiki from '@shikijs/rehype'
import matter from 'gray-matter'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
/** apps/web/scripts/admin → 仓库根 */
const ROOT = path.resolve(__dirname, '../../../..')
const CONTENT_DIR = process.env.CONTENT_DIR
  ? path.resolve(process.env.CONTENT_DIR)
  : path.join(ROOT, 'content')
const PUBLIC_DIR = path.join(ROOT, 'apps/web/public')
const UI_DIR = path.join(__dirname, 'ui')

const PORT = Number(process.env.ADMIN_PORT ?? 2333)
const HOST = '127.0.0.1'

/** 与 apps/web/src/i18n/config.ts 保持一致 */
const LOCALES = ['zh', 'zh-TW', 'en', 'ja', 'ko']
const DEFAULT_LOCALE = 'zh'

/**
 * 内容类型注册表。
 * - markdown：一个文件一篇，可放在 <dir>/<locale>/ 下做译文覆盖
 * - json：整份配置文件，localized 表示支持 <name>.<locale>.json
 */
const TYPES = {
  posts: { kind: 'markdown', dir: 'posts', localized: true, titleKey: 'title' },
  notes: { kind: 'markdown', dir: 'notes', localized: true, titleKey: 'title' },
  projects: {
    kind: 'markdown',
    dir: 'projects',
    localized: true,
    titleKey: 'name',
  },
  pages: { kind: 'markdown', dir: 'pages', localized: true, titleKey: 'title' },
  says: { kind: 'json', name: 'says', localized: false },
  friends: { kind: 'json', name: 'friends', localized: false },
  site: { kind: 'json', name: 'site', localized: true },
  navigation: { kind: 'json', name: 'navigation', localized: true },
}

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

let processor = null
const getProcessor = () =>
  (processor ??= unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeSlug)
    .use(rehypeShiki, {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      langs: SHIKI_LANGS,
      fallbackLanguage: 'text',
    })
    .use(rehypeStringify, { allowDangerousHtml: true }))

const renderMarkdown = async (markdown) => {
  if (!markdown.trim()) return ''
  const html = await getProcessor().process(markdown)
  return String(html)
}

/* ---------- 文件系统工具 ---------- */

const readDirSafe = (dir) =>
  readdir(dir).catch((error) => {
    if (error.code === 'ENOENT') return []
    throw error
  })

const exists = (file) =>
  stat(file).then(
    () => true,
    () => false,
  )

const FILE_RE = /^[\p{L}\p{N}][\p{L}\p{N}._ -]*\.md$/u

/** 文件名清洗：去掉路径分隔符与控制字符，补上 .md。 */
const sanitizeFile = (name) => {
  const base = path
    .basename(String(name ?? ''))
    .replaceAll('\\', '')
    .replaceAll('/', '')
    .replace(/[\u0000-\u001f]/g, '')
    .trim()
  if (!base) return ''
  const withExt = base.endsWith('.md') ? base : `${base}.md`
  return FILE_RE.test(withExt) ? withExt : ''
}

const docDirFor = (type, locale) => {
  const cfg = TYPES[type]
  return path.join(
    CONTENT_DIR,
    cfg.dir,
    locale === DEFAULT_LOCALE ? '' : locale,
  )
}

const docPathFor = (type, locale, file) =>
  path.join(docDirFor(type, locale), file)

const jsonPathFor = (type, locale) => {
  const cfg = TYPES[type]
  const suffix = locale === DEFAULT_LOCALE ? '' : `.${locale}`
  return path.join(CONTENT_DIR, `${cfg.name}${suffix}.json`)
}

const readJsonFile = async (file, fallback) => {
  if (!(await exists(file))) return fallback
  return JSON.parse(await readFile(file, 'utf8'))
}

const stripEmpty = (data) =>
  Object.fromEntries(
    Object.entries(data).filter(([, value]) => {
      if (value === undefined || value === null || value === '') return false
      if (Array.isArray(value) && value.length === 0) return false
      return true
    }),
  )

const serializeDoc = (frontmatter, body) => {
  const cleaned = stripEmpty(frontmatter)
  const text = matter.stringify(`${String(body ?? '').trim()}\n`, cleaned)
  return text.startsWith('---') ? text : `---\n${text}`
}

/* ---------- 列表 / 读取 ---------- */

const listMarkdown = async (type, locale) => {
  const baseDir = docDirFor(type, DEFAULT_LOCALE)
  const localeDir = docDirFor(type, locale)
  const baseNames = (await readDirSafe(baseDir)).filter((n) => n.endsWith('.md'))
  const localeNames =
    locale === DEFAULT_LOCALE
      ? []
      : (await readDirSafe(localeDir)).filter((n) => n.endsWith('.md'))

  const names = new Set([...baseNames, ...localeNames])
  const items = []

  for (const file of [...names].sort()) {
    const localized = localeNames.includes(file)
    const full = localized ? path.join(localeDir, file) : path.join(baseDir, file)
    const raw = await readFile(full, 'utf8')
    const { data, content } = matter(raw)
    items.push({
      file,
      title: String(data[TYPES[type].titleKey] ?? file.replace(/\.md$/, '')),
      date: data.date ? new Date(data.date).toISOString() : '',
      draft: data.draft === true,
      updated: data.updated ? new Date(data.updated).toISOString() : '',
      localized,
      summary: data.summary ? String(data.summary) : '',
      category: data.category ? String(data.category) : '',
      bodyLength: content.trim().length,
    })
  }

  return items.sort((a, b) => +new Date(b.date || 0) - +new Date(a.date || 0))
}

/* ---------- HTTP ---------- */

const sendJson = (res, status, data) => {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  res.end(body)
}

const readBody = (req, limit = 24 * 1024 * 1024) =>
  new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > limit) {
        reject(new Error('请求体过大'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })

const readJsonBody = async (req) => {
  const raw = await readBody(req)
  if (!raw) return {}
  return JSON.parse(raw)
}

const getType = (type) => {
  const cfg = TYPES[type]
  if (!cfg) {
    const error = new Error(`未知内容类型：${type}`)
    error.status = 400
    throw error
  }
  return cfg
}

const assertLocale = (locale) => (LOCALES.includes(locale) ? locale : DEFAULT_LOCALE)

const handleApi = async (req, res, url) => {
  const { pathname } = url
  const method = req.method ?? 'GET'

  if (pathname === '/api/state' && method === 'GET') {
    const categories = await readJsonFile(
      path.join(CONTENT_DIR, 'categories.json'),
      [],
    )
    return sendJson(res, 200, {
      root: ROOT,
      contentDir: CONTENT_DIR,
      publicDir: PUBLIC_DIR,
      locales: LOCALES,
      defaultLocale: DEFAULT_LOCALE,
      categories,
      types: Object.keys(TYPES),
      port: PORT,
    })
  }

  if (pathname === '/api/list' && method === 'GET') {
    const type = url.searchParams.get('type') ?? 'posts'
    const locale = assertLocale(url.searchParams.get('locale') ?? DEFAULT_LOCALE)
    const cfg = getType(type)
    if (cfg.kind !== 'markdown') return sendJson(res, 200, { items: [] })
    return sendJson(res, 200, { items: await listMarkdown(type, locale) })
  }

  if (pathname === '/api/doc') {
    const type = url.searchParams.get('type') ?? 'posts'
    const locale = assertLocale(url.searchParams.get('locale') ?? DEFAULT_LOCALE)
    getType(type)

    if (method === 'GET') {
      const file = sanitizeFile(url.searchParams.get('file'))
      if (!file) return sendJson(res, 400, { error: '缺少 file 参数' })
      const localizedPath = docPathFor(type, locale, file)
      const basePath = docPathFor(type, DEFAULT_LOCALE, file)
      const full = (await exists(localizedPath)) ? localizedPath : basePath
      if (!(await exists(full))) return sendJson(res, 404, { error: '文件不存在' })
      const raw = await readFile(full, 'utf8')
      const { data, content } = matter(raw)
      return sendJson(res, 200, {
        file,
        frontmatter: data,
        body: content.replace(/^\n+/, ''),
        source: full === localizedPath && locale !== DEFAULT_LOCALE ? locale : DEFAULT_LOCALE,
        path: path.relative(ROOT, full),
      })
    }

    if (method === 'PUT') {
      const payload = await readJsonBody(req)
      const file = sanitizeFile(payload.file)
      if (!file) return sendJson(res, 400, { error: '文件名不合法' })
      const full = docPathFor(type, locale, file)
      await mkdir(path.dirname(full), { recursive: true })
      await writeFile(full, serializeDoc(payload.frontmatter ?? {}, payload.body), 'utf8')
      return sendJson(res, 200, {
        ok: true,
        file,
        path: path.relative(ROOT, full),
        preview: await renderMarkdown(payload.body ?? ''),
      })
    }

    if (method === 'DELETE') {
      const payload = await readJsonBody(req)
      const file = sanitizeFile(payload.file)
      if (!file) return sendJson(res, 400, { error: '文件名不合法' })
      const full = docPathFor(type, locale, file)
      if (!(await exists(full))) return sendJson(res, 404, { error: '文件不存在' })
      await unlink(full)
      return sendJson(res, 200, { ok: true })
    }

    return sendJson(res, 405, { error: '不支持的方法' })
  }

  if (pathname === '/api/json') {
    const type = url.searchParams.get('type') ?? 'site'
    const locale = assertLocale(url.searchParams.get('locale') ?? DEFAULT_LOCALE)
    const cfg = getType(type)
    if (cfg.kind !== 'json') return sendJson(res, 400, { error: '不是 JSON 类型' })

    const effectiveLocale = cfg.localized ? locale : DEFAULT_LOCALE
    const file = jsonPathFor(type, effectiveLocale)

    if (method === 'GET') {
      const existsFile = await exists(file)
      const base = existsFile
        ? await readJsonFile(file, {})
        : await readJsonFile(jsonPathFor(type, DEFAULT_LOCALE), {})
      return sendJson(res, 200, {
        data: base,
        file: path.basename(file),
        path: path.relative(ROOT, file),
        exists: existsFile,
        inherited: !existsFile && effectiveLocale !== DEFAULT_LOCALE,
      })
    }

    if (method === 'PUT') {
      const payload = await readJsonBody(req)
      if (payload.data === undefined) return sendJson(res, 400, { error: '缺少 data' })
      await mkdir(path.dirname(file), { recursive: true })
      await writeFile(file, `${JSON.stringify(payload.data, null, 2)}\n`, 'utf8')
      return sendJson(res, 200, { ok: true, path: path.relative(ROOT, file) })
    }

    return sendJson(res, 405, { error: '不支持的方法' })
  }

  if (pathname === '/api/preview' && method === 'POST') {
    const payload = await readJsonBody(req)
    return sendJson(res, 200, { html: await renderMarkdown(payload.body ?? '') })
  }

  if (pathname === '/api/upload' && method === 'POST') {
    const payload = await readJsonBody(req)
    const name = path.basename(String(payload.name ?? 'image.png'))
    const ext = path.extname(name).toLowerCase()
    const allowed = ['.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif', '.avif']
    if (!allowed.includes(ext)) {
      return sendJson(res, 400, { error: `不支持的图片格式：${ext || '未知'}` })
    }
    const buffer = Buffer.from(String(payload.data ?? ''), 'base64')
    if (!buffer.length) return sendJson(res, 400, { error: '图片为空' })
    if (buffer.length > 8 * 1024 * 1024) {
      return sendJson(res, 400, { error: '图片超过 8MB' })
    }
    const slug =
      path
        .basename(name, ext)
        .replace(/[^\p{L}\p{N}._-]+/gu, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'image'
    const dir = path.join(PUBLIC_DIR, 'images/uploads')
    await mkdir(dir, { recursive: true })
    const fileName = `${Date.now()}-${slug}${ext}`
    await writeFile(path.join(dir, fileName), buffer)
    return sendJson(res, 200, { path: `/images/uploads/${fileName}` })
  }

  return sendJson(res, 404, { error: '未知接口' })
}

const STATIC_FILES = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/app.js': 'app.js',
  '/style.css': 'style.css',
}

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
}

const serveStatic = async (res, pathname) => {
  const file = STATIC_FILES[pathname]
  if (!file) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
    res.end('Not found')
    return
  }
  const body = await readFile(path.join(UI_DIR, file))
  res.writeHead(200, {
    'content-type': CONTENT_TYPES[path.extname(file)] ?? 'text/plain',
    'cache-control': 'no-store',
  })
  res.end(body)
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? HOST}`)
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url)
    } else {
      await serveStatic(res, url.pathname)
    }
  } catch (error) {
    const status = error?.status ?? 500
    sendJson(res, status, { error: String(error?.message ?? error) })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`\n  余白 · 本地写作后台`)
  console.log(`  http://${HOST}:${PORT}`)
  console.log(`  内容目录：${CONTENT_DIR}`)
  console.log(`  图片目录：${path.join(PUBLIC_DIR, 'images/uploads')}`)
  console.log(`  保存后请重新构建：pnpm build\n`)
})
