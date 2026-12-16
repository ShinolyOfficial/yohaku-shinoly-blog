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

/** Asia/Shanghai 固定 +08:00（无夏令时），用于构建期与客户端一致的日期分组。 */
const TZ_OFFSET_MS = 8 * 60 * 60 * 1000

export const ymdOf = (iso: string) => {
  const date = new Date(new Date(iso).getTime() + TZ_OFFSET_MS)
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  }
}

/** 月份名按语言输出；输入固定为 UTC 的当月一号，保证服务端与客户端一致。 */
export const formatMonthName = (month: number, locale: string) =>
  new Intl.DateTimeFormat(DATE_LOCALE[locale as Locale] ?? 'zh-CN', {
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2026, month - 1, 1)))

export const formatDayOfMonth = (iso: string) =>
  String(ymdOf(iso).day).padStart(2, '0')
