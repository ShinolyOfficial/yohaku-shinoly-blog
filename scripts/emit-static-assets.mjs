import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

/**
 * 静态导出后的收尾：
 * 1. 生成根路径 /index.html —— 默认语言的入口跳转页（静态托管下不依赖 middleware）
 * 2. 写入 .nojekyll（GitHub Pages 直接托管时保留 _next 目录）
 * 3. 校验 feed / sitemap / robots / llms.txt 是否已在构建期产出
 */

const DEFAULT_LOCALE = 'zh'
const OUT_DIR = path.resolve(import.meta.dirname, '../apps/web/out')

const redirectPage = (locale) => `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Redirecting…</title>
    <link rel="canonical" href="/${locale}/" />
    <meta name="robots" content="noindex" />
    <meta http-equiv="refresh" content="0; url=/${locale}/" />
    <script>location.replace('/${locale}/' + location.search + location.hash)</script>
    <style>
      html { font-family: system-ui, sans-serif; }
      body { display: grid; place-items: center; min-height: 100vh; margin: 0; }
      a { color: #3f7d6f; }
    </style>
  </head>
  <body>
    <p>Redirecting to <a href="/${locale}/">/${locale}/</a>…</p>
  </body>
</html>
`

const required = ['feed.xml', 'sitemap.xml', 'robots.txt', 'llms.txt']

await mkdir(OUT_DIR, { recursive: true })
await writeFile(path.join(OUT_DIR, 'index.html'), redirectPage(DEFAULT_LOCALE))
await writeFile(path.join(OUT_DIR, '.nojekyll'), '')

for (const file of required) {
  await readFile(path.join(OUT_DIR, file))
}

console.log(`✓ 根跳转页 → /${DEFAULT_LOCALE}/`)
console.log(`✓ 构建期产物已就位：${required.join(', ')}`)
