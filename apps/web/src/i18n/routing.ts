import { defineRouting } from 'next-intl/routing'

import { defaultLocale, locales } from './config'

/**
 * 静态托管形态：默认语言（zh）不带前缀，其余语言带 /<locale> 前缀。
 * 没有 middleware，所以 `[locale]` 路由照常构建 5 份；默认语言那棵树由
 * `scripts/emit-static-assets.mjs` 从 `out/zh/` 挪到 `out/` 根目录。
 */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
  alternateLinks: false,
})
