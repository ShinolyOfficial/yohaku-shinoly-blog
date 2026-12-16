import { defineRouting } from 'next-intl/routing'

import { defaultLocale, locales } from './config'

/**
 * 静态托管形态：所有语言都带显式前缀（/zh、/en …），根路径由
 * `src/app/page.tsx` 生成一个静态跳转页，因此不需要 middleware。
 */
export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
  alternateLinks: false,
})
