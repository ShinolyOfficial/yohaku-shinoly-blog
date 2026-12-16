import type { Locale } from '~/i18n/config'

const HTML_LANG: Record<Locale, string> = {
  zh: 'zh-CN',
  'zh-TW': 'zh-Hant-TW',
  en: 'en',
  ja: 'ja',
  ko: 'ko',
}

/** 内容语言 → `<html lang>` / hreflang 值。 */
export const htmlLangOf = (locale: string) =>
  HTML_LANG[locale as Locale] ?? locale

const DATE_LOCALE: Record<Locale, string> = {
  zh: 'zh-CN',
  'zh-TW': 'zh-TW',
  en: 'en-US',
  ja: 'ja-JP',
  ko: 'ko-KR',
}

export const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(DATE_LOCALE[locale as Locale] ?? 'zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Shanghai',
  }).format(new Date(iso))

export const formatYearMonth = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(DATE_LOCALE[locale as Locale] ?? 'zh-CN', {
    year: 'numeric',
    month: '2-digit',
    timeZone: 'Asia/Shanghai',
  }).format(new Date(iso))

/** 机器可读日期（用于 <time dateTime>）。 */
export const isoDayOf = (iso: string) => new Date(iso).toISOString().slice(0, 10)
