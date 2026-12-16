export const locales = ['zh', 'zh-TW', 'en', 'ja', 'ko'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'zh'
export const defaultTimeZone = 'Asia/Shanghai'

export const isSupportedLocale = (code?: string | null): code is Locale =>
  !!code && (locales as readonly string[]).includes(code)

/** 内容回退链：非默认语言缺失译文时回落到默认语言。 */
export const contentFallbackChain = (locale: string): Locale[] =>
  locale === defaultLocale ? [defaultLocale] : [locale as Locale, defaultLocale]
