'use client'

import { useLocale } from 'next-intl'

import { usePathname } from '~/i18n/navigation'
import { defaultLocale, locales } from '~/i18n/config'
import { clsxm } from '~/lib/cn'

const LABEL: Record<string, string> = {
  zh: '简体',
  'zh-TW': '繁體',
  en: 'EN',
  ja: '日本語',
  ko: '한국어',
}

/**
 * 语言切换：只改前缀，路径其余部分不变。
 *
 * 静态导出没有 middleware，next-intl 的 `Link` / `router` 在指定 `locale` 时
 * 一律强制加前缀（默认语言会得到 `/zh/...`，线上并不存在），所以这里自己拼
 * 目标路径、用普通 `<a>` 整页跳转——语言切换本来就极少发生。
 */
export const LocaleSwitcher = () => {
  const locale = useLocale()
  const pathname = usePathname()

  return (
    <div className="flex flex-wrap items-center gap-x-2">
      {locales.map((item) => {
        const href =
          item === defaultLocale ? pathname : `/${item}${pathname}`

        return (
          <a
            className={clsxm(
              'transition-colors',
              item === locale ? 'text-neutral-9' : 'hover:text-neutral-9',
            )}
            href={href}
            hrefLang={item}
            key={item}
          >
            {LABEL[item] ?? item}
          </a>
        )
      })}
    </div>
  )
}
