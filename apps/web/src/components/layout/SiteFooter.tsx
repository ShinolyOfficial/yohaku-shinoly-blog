import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { Link } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import type { SiteConfig, ThemeConfig } from '~/lib/content/types'

import { LocaleSwitcher } from './LocaleSwitcher'
import { ThemeToggle } from './ThemeToggle'

const MARKS = [
  '-left-6 top-0 h-px w-4',
  'left-0 -top-6 h-4 w-px',
  '-right-6 top-0 h-px w-4',
  'right-0 -top-6 h-4 w-px',
  '-left-6 bottom-0 h-px w-4',
  'left-0 -bottom-6 h-4 w-px',
  '-right-6 bottom-0 h-px w-4',
  'right-0 -bottom-6 h-4 w-px',
]

const CropMarks = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
    {MARKS.map((position) => (
      <span className={`absolute bg-neutral-5 ${position}`} key={position} />
    ))}
  </div>
)

const linkClass =
  'self-start text-copy-13 leading-[26px] text-neutral-8 hover:underline hover:decoration-current/30 hover:underline-offset-2'

const Column = ({
  index,
  title,
  className,
  children,
}: {
  index: number
  title: string
  className?: string
  children: ReactNode
}) => (
  <div className={clsxm('flex min-w-0 flex-col', className)}>
    <span className="mb-1 font-mono text-caption-10 tracking-[0.1em] text-neutral-6">
      {String(index).padStart(2, '0')} {title}
    </span>
    {children}
  </div>
)

export const SiteFooter = async ({
  site,
  theme,
}: {
  site: SiteConfig
  theme: ThemeConfig
}) => {
  const t = await getTranslations('common')
  const currentYear = new Date().getFullYear().toString()
  const since = theme.copyrightSince ?? currentYear
  const copyrightDate =
    since === currentYear ? currentYear : `${since}–${currentYear}`

  const sections = theme.footerSections ?? []
  const buildTime = process.env.BUILD_TIME

  return (
    <footer className="relative z-[1] mt-32 pb-24 pt-6 md:pb-10 md:pt-10" data-hide-print>
      <div className="px-4 sm:px-8">
        <div className="mx-auto min-w-0 max-w-7xl lg:px-8">
          <div className="relative isolate md:px-12 md:py-9">
            <div aria-hidden className="paper-panel-color absolute inset-0 -z-1 hidden md:block" />
            <CropMarks />

            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-8">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <Link
                  className="font-serif text-[22px] font-semibold leading-none tracking-[0.04em] text-neutral-9"
                  href="/"
                >
                  {site.title}
                </Link>
                {site.motto && (
                  <span className="font-serif text-copy-13 italic text-neutral-7">
                    {site.motto}
                  </span>
                )}
              </div>
              <span className="font-mono text-caption-10 uppercase tracking-[0.08em] text-neutral-6">
                {site.author.name}
              </span>
            </div>

            <div className="paper-hairline my-6 border-t md:mb-[22px] md:mt-[26px]" />

            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr">
              {sections.map((section, index) => (
                <Column index={index + 1} key={section.name} title={section.name}>
                  {section.links.map((link) => (
                    <FooterLink
                      className={linkClass}
                      external={link.external}
                      href={link.href}
                      key={link.href}
                    >
                      {link.name}
                    </FooterLink>
                  ))}
                </Column>
              ))}

              <Column index={sections.length + 1} title={t('footer_section_follow')}>
                <a className={linkClass} href="/feed.xml" rel="noreferrer" target="_blank">
                  {t('rss_subscribe')}
                </a>
                <a className={linkClass} href="/sitemap.xml" rel="noreferrer" target="_blank">
                  {t('sitemap')}
                </a>
                <a className={linkClass} href="/llms.txt" rel="noreferrer" target="_blank">
                  llms.txt
                </a>
              </Column>

              <Column
                className="col-span-2 sm:col-span-4 lg:col-span-1"
                index={sections.length + 2}
                title={t('footer_section_settings')}
              >
                <div className="flex flex-col items-start text-label-12 leading-[26px] text-neutral-6">
                  <ThemeToggle />
                  <LocaleSwitcher />
                </div>
              </Column>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-mono text-caption-10 uppercase tracking-[0.06em] text-neutral-6 md:mt-9">
            <span>余白 / Yohaku</span>
            <Dash />
            <span>{formatBuildTime(buildTime)}</span>
            <Dash />
            <span>
              © {copyrightDate} {site.author.name}
            </span>
            {site.icp && (
              <>
                <Dash />
                <a
                  className="border-b border-transparent transition-colors hover:border-neutral-5 hover:text-neutral-8"
                  href={site.icp.link}
                  rel="noreferrer"
                  target="_blank"
                >
                  {site.icp.text}
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}

const formatBuildTime = (time?: string) => {
  const date = time ? new Date(time) : new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getUTCFullYear()}/${pad(date.getUTCMonth() + 1)}/${pad(date.getUTCDate())}`
}

const Dash = () => (
  <span aria-hidden className="select-none text-neutral-5">
    —
  </span>
)

const FooterLink = ({
  external,
  href,
  className,
  children,
}: {
  external?: boolean
  href: string
  className?: string
  children: ReactNode
}) =>
  external ? (
    <a className={className} href={href} rel="noreferrer" target="_blank">
      {children}
      <span className="ml-0.5 text-neutral-6">↗</span>
    </a>
  ) : (
    <Link className={className} href={href}>
      {children}
    </Link>
  )
