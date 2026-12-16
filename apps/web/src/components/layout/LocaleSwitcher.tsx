'use client'

import { useLocale } from 'next-intl'
import { useTransition } from 'react'

import { usePathname, useRouter } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import { locales } from '~/i18n/config'

const LABEL: Record<string, string> = {
  zh: '简体',
  'zh-TW': '繁體',
  en: 'EN',
  ja: '日本語',
  ko: '한국어',
}

/** 语言切换：只改变前缀，路径其余部分不变（静态产物里每个前缀都是实体目录）。 */
export const LocaleSwitcher = () => {
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <div className={clsxm('flex flex-wrap items-center gap-x-2', pending && 'opacity-60')}>
      {locales.map((item) => (
        <button
          className={clsxm(
            'transition-colors',
            item === locale
              ? 'text-neutral-9'
              : 'hover:text-neutral-9',
          )}
          key={item}
          type="button"
          onClick={() => {
            startTransition(() => {
              router.replace(pathname, { locale: item })
            })
          }}
        >
          {LABEL[item] ?? item}
        </button>
      ))}
    </div>
  )
}
