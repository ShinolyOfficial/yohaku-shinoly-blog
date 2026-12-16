'use client'

import { useEffect, useState } from 'react'

import { clsxm } from '~/lib/cn'

type Theme = 'light' | 'dark'

const STORAGE_KEY = 'yohaku-theme'

const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'

const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // 隐私模式下 localStorage 不可写，忽略即可
  }
}

/**
 * 主题切换。首屏的 data-theme 由 layout 里的内联脚本决定（无闪烁），
 * 这里只负责后续切换。
 */
export const ThemeToggle = ({ className }: { className?: string }) => {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    setTheme(currentTheme())
  }, [])

  const toggle = () => {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    setTheme(next)
  }

  return (
    <button
      aria-label="Toggle theme"
      className={clsxm(
        'inline-flex items-center gap-1.5 text-label-12 leading-[26px] text-neutral-6 transition-colors hover:text-neutral-9',
        className,
      )}
      type="button"
      onClick={toggle}
    >
      <i
        aria-hidden
        className={clsxm(
          'size-3.5',
          theme === 'dark' ? 'i-mingcute-sun-line' : 'i-mingcute-moon-line',
        )}
      />
      <span>Theme</span>
    </button>
  )
}
