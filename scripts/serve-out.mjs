import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'

/** 最小静态服务器：本地预览 out/，未知路径回落 404.html。 */
const root = path.resolve(import.meta.dirname, '../apps/web/out')
const port = Number(process.env.PORT ?? 4173)

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8',
}

const resolveFile = (urlPath) => {
  const decoded = decodeURIComponent(urlPath.split('?')[0])
  const candidates = [
    path.join(root, decoded),
    path.join(root, decoded, 'index.html'),
  ]

  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  }
  return null
}

createServer((req, res) => {
  const file = resolveFile(req.url ?? '/')
  if (!file) {
    const notFound = path.join(root, '404.html')
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' })
    createReadStream(notFound).pipe(res)
    return
  }

  res.writeHead(200, {
    'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
  })
  createReadStream(file).pipe(res)
}).listen(port, () => {
  console.log(`preview: http://localhost:${port}`)
})
