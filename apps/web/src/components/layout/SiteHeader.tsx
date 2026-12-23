'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { Link, usePathname } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import { isExternal } from '~/lib/route'
import type { NavItem } from '~/lib/content/types'

import {
  InkStroke,
  PaperPanelSurface,
  paperPanelHostClassName,
} from './PaperPanel'
import { ThemeToggle } from './ThemeToggle'

const LogoMark = ({ size = 28 }: { size?: number }) => (
  <svg
    aria-hidden
    fill="none"
    height={size}
    viewBox="0 0 32 32"
    width={size}
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect
      height="27"
      rx="4"
      stroke="currentColor"
      strokeOpacity="0.28"
      width="27"
      x="2.5"
      y="2.5"
    />
    <path
      d="M9 22c3.2-1.6 5.4-4.6 6.2-8.2.4-1.9 1.4-2.8 2.6-2.8 1.7 0 2.6 1.3 2.6 3.1 0 2.5-1.7 4.3-4 4.3"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="1.6"
    />
    <circle cx="22.5" cy="22.5" fill="currentColor" r="1.4" />
  </svg>
)

const isActivePath = (pathname: string, href: string) => {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

const useHeaderScrollState = () => {
  const [state, setState] = useState({ scrolled: false, hidden: false })
  const lastY = useRef(0)

  useEffect(() => {
    lastY.current = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY.current
      if (Math.abs(delta) < 6) return
      lastY.current = y
      setState({
        scrolled: y > 12,
        hidden: y > 160 && delta > 0,
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return state
}

export const SiteHeader = ({
  siteTitle,
  nav,
  searchLabel,
}: {
  siteTitle: string
  nav: NavItem[]
  searchLabel: string
}) => {
  const pathname = usePathname()
  const { scrolled, hidden } = useHeaderScrollState()
  const [menuOpen, setMenuOpen] = useState(false)

  const activeHref = useMemo(
    () => nav.find((item) => isActivePath(pathname, item.href))?.href,
    [nav, pathname],
  )

  const closeMenu = useCallback(() => setMenuOpen(false), [])

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen, closeMenu])

  return (
    <>
      {/* 桌面端：置顶导航条，滚动后浮出纸面 */}
      <header
        className={clsxm(
          'yohaku-page-right-inset fixed inset-x-0 top-0 z-30 hidden transition-[transform,opacity] duration-300 lg:block',
          hidden ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100',
        )}
        data-hide-print
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-8 px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              aria-label={siteTitle}
              className="text-neutral-8 transition-colors hover:text-accent"
              href="/"
            >
              <LogoMark />
            </Link>
            <Link
              className="shrink-0 [font-family:var(--font-logo-latin)] text-[19px] tracking-[0.02em] text-neutral-9"
              href="/"
            >
              {siteTitle}
            </Link>
          </div>

          <div
            className={clsxm(
              paperPanelHostClassName,
              'flex items-center gap-1 px-2 transition-all duration-300',
              scrolled ? 'h-[38px]' : 'h-[38px]',
            )}
          >
            {scrolled && <PaperPanelSurface />}
            <nav className="flex items-center text-[13.5px] font-medium">
              {nav.map((item) => {
                const active = item.href === activeHref
                const className = clsxm(
                  'relative inline-flex items-center whitespace-nowrap px-3.5 py-1.5 transition-colors duration-200',
                  active
                    ? 'text-neutral-10'
                    : 'text-neutral-7 hover:text-neutral-10',
                )
                return isExternal(item.href) ? (
                  <a
                    className={className}
                    href={item.href}
                    key={item.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    {item.title}
                  </a>
                ) : (
                  <Link className={className} href={item.href} key={item.href}>
                    {item.title}
                    {active && (
                      <InkStroke className="absolute -left-[5px] top-[calc(100%+1px)] w-[calc(100%+10px)]" />
                    )}
                  </Link>
                )
              })}
            </nav>
            <span aria-hidden className="paper-hairline ml-2 h-4 border-l" />
            <Link
              aria-label={searchLabel}
              className="ml-2 flex size-7 items-center justify-center rounded-full text-neutral-6 transition-colors hover:text-accent"
              href="/search"
            >
              <i aria-hidden className="i-mingcute-search-line size-4" />
            </Link>
            <ThemeToggle className="ml-1" />
          </div>
        </div>
      </header>

      {/* 移动端：底部胶囊 */}
      <div
        className="pointer-events-none fixed inset-x-3.5 bottom-[calc(0.875rem+env(safe-area-inset-bottom))] z-30 lg:hidden"
        data-hide-print
        style={{ marginRight: 'var(--removed-body-scroll-bar-size)' }}
      >
        <div
          className={clsxm(
            'pointer-events-auto mx-auto flex h-11 w-[78%] items-center',
            'rounded-[22px] border border-black/5 bg-[#fefefb] dark:border-white/[0.04] dark:bg-neutral-2',
            'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_14px_rgba(0,0,0,0.06)]',
          )}
        >
          <Link
            className="flex h-full min-w-0 flex-1 items-center pl-4"
            href="/"
          >
            <span className="truncate font-serif text-copy-15 tracking-[0.05em] text-neutral-8">
              {siteTitle}
            </span>
          </Link>
          <button
            aria-expanded={menuOpen}
            aria-label="Menu"
            className="flex h-full w-12 shrink-0 items-center justify-center text-neutral-5"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <i
              aria-hidden
              className={clsxm(
                'size-4',
                menuOpen ? 'i-mingcute-close-line' : 'i-mingcute-menu-line',
              )}
            />
          </button>
        </div>
      </div>

      {/* 移动端抽屉 */}
      <div
        className={clsxm(
          'fixed inset-0 z-[29] bg-black/[0.06] backdrop-blur-[2px] transition-opacity duration-200 lg:hidden dark:bg-black/[0.3]',
          menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={closeMenu}
      />
      <div
        className={clsxm(
          'fixed inset-x-0 bottom-0 z-[31] rounded-t-2xl border-t border-black/5 bg-[#fefefb] px-5 pb-[calc(4.5rem+env(safe-area-inset-bottom))] pt-5 transition-transform duration-300 lg:hidden dark:border-white/[0.06] dark:bg-neutral-2',
          menuOpen ? 'translate-y-0' : 'pointer-events-none translate-y-full',
        )}
        role="dialog"
      >
        <nav className="flex flex-col">
          {nav.map((item) => (
            <Link
              className={clsxm(
                'flex items-center justify-between border-b border-dashed border-black/[0.06] py-3 text-copy-15 dark:border-white/[0.06]',
                item.href === activeHref
                  ? 'text-neutral-10'
                  : 'text-neutral-7',
              )}
              href={item.href}
              key={item.href}
              onClick={closeMenu}
            >
              {item.title}
              <i aria-hidden className="i-mingcute-right-line size-3.5 text-neutral-5" />
            </Link>
          ))}
        </nav>
        <div className="mt-4 flex items-center justify-between">
          <ThemeToggle />
          <div className="flex items-center gap-4">
            <Link
              className="text-label-12 text-neutral-6"
              href="/search"
              onClick={closeMenu}
            >
              {searchLabel}
            </Link>
            <a className="text-label-12 text-neutral-6" href="/feed.xml">
              RSS
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
