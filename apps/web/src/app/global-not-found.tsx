import '../styles/index.css'

import type { Metadata } from 'next'

import { defaultLocale } from '~/i18n/config'
import zh from '~/messages/zh/common.json'

export const metadata: Metadata = {
  title: zh.notfound_title,
  robots: { index: false },
}

/**
 * 全局 404：静态导出会把它写成 out/404.html，静态托管平台（Netlify / Vercel /
 * GitHub Pages / Nginx）在没有命中任何文件时直接返回这一页。
 *
 * 单独成页意味着它不能依赖 [locale] 布局，因此这里自带 <html> 与样式。
 */
export default function GlobalNotFound() {
  return (
    <html lang="zh-CN">
      <body className="m-0 min-h-screen font-sans antialiased">
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
          <div className="font-mono text-caption-10 uppercase tracking-[0.3em] text-neutral-4">
            404
          </div>
          <h1 className="mt-5 font-serif text-title-28 text-neutral-9">
            {zh.notfound_title}
          </h1>
          <p className="mt-3 max-w-[36ch] text-copy-13 leading-relaxed text-neutral-6">
            {zh.notfound_description}
          </p>
          <a
            className="mt-8 text-label-12 text-accent yohaku-link--underline"
            href={`/${defaultLocale}/`}
          >
            {zh.back_home}
          </a>
        </main>
      </body>
    </html>
  )
}
