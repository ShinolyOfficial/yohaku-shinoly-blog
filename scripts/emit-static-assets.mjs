import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

/**
 * 静态导出后的收尾：
 * 1. 默认语言（zh）不带前缀：把 `out/zh/` 整棵树挪到 `out/` 根目录
 * 2. 写入 .nojekyll（GitHub Pages 直接托管时保留 _next 目录）
 * 3. 校验 feed / sitemap / robots / llms.txt 是否已在构建期产出
 */

const DEFAULT_LOCALE = 'zh'
const OUT_DIR = path.resolve(import.meta.dirname, '../apps/web/out')
const DEFAULT_LOCALE_DIR = path.join(OUT_DIR, DEFAULT_LOCALE)

const exists = async (target) => {
  try {
    await stat(target)
    return true
  } catch {
    return false
  }
}

const required = ['feed.xml', 'sitemap.xml', 'robots.txt', 'llms.txt']

await mkdir(OUT_DIR, { recursive: true })

if (await exists(DEFAULT_LOCALE_DIR)) {
  // 覆盖同名文件（例如 index.html、404.html），其余文件原样并入
  await cp(DEFAULT_LOCALE_DIR, OUT_DIR, { recursive: true, force: true })
  await rm(DEFAULT_LOCALE_DIR, { recursive: true, force: true })
  console.log(`✓ 默认语言产物已上提：out/${DEFAULT_LOCALE}/ → out/`)
} else {
  throw new Error(`缺少默认语言产物：out/${DEFAULT_LOCALE}/`)
}

await writeFile(path.join(OUT_DIR, '.nojekyll'), '')

// 技能的「查看原始 Markdown」直链：把 content/skills/*.md 复制成
// out/skills/<slug>/SKILL.md，静态托管下就是一个普通文件。
const SKILLS_SRC = path.resolve(import.meta.dirname, '../content/skills')
if (await exists(SKILLS_SRC)) {
  for (const name of await readdir(SKILLS_SRC)) {
    if (!name.endsWith('.md')) continue
    const raw = await readFile(path.join(SKILLS_SRC, name), 'utf8')
    const slug = raw.match(/^slug:\s*(.+)$/m)?.[1]?.trim() ?? name.replace(/\.md$/, '')
    const target = path.join(OUT_DIR, 'skills', slug, 'SKILL.md')
    await mkdir(path.dirname(target), { recursive: true })
    await writeFile(target, raw)
  }
}

for (const file of required) {
  await readFile(path.join(OUT_DIR, file))
}

console.log(`✓ 构建期产物已就位：${required.join(', ')}`)
