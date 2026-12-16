import { fileURLToPath } from 'node:url'

import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 纯静态导出：产物为 out/ 目录，线上不需要 Node 运行时。
  output: 'export',
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // 静态导出下 next/image 走 unoptimized，图片只来自仓库内 public/
    unoptimized: true,
  },
  experimental: {
    globalNotFound: true,
  },
  env: {
    BUILD_TIME: new Date().toISOString(),
  },
  turbopack: {
    root: fileURLToPath(new URL('../..', import.meta.url)),
  },
}

export default withNextIntl(nextConfig)
