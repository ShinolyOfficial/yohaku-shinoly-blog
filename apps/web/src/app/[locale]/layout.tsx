import '../../styles/index.css'

import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import type { PropsWithChildren } from 'react'

import { SiteFooter } from '~/components/layout/SiteFooter'
import { SiteHeader } from '~/components/layout/SiteHeader'
import { PaperPanelFilters } from '~/components/layout/PaperPanel'
import { ThemeScript } from '~/components/layout/ThemeScript'
import { defaultTimeZone, isSupportedLocale, locales } from '~/i18n/config'
import { htmlLangOf } from '~/lib/format'
import {
  getNavigation,
  getSiteConfig,
  getPages,
  getThemeConfig,
} from '~/lib/content/loader'
import { sitePath } from '~/lib/route'

export const dynamicParams = false

export const generateStaticParams = () => locales.map((locale) => ({ locale }))

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fefefb' },
    { media: '(prefers-color-scheme: dark)', color: '#141414' },
  ],
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => {
  const { locale } = await params
  const site = getSiteConfig(locale)

  return {
    metadataBase: new URL(site.url),
    title: {
      default: site.title,
      template: `%s · ${site.title}`,
    },
    description: site.description,
    keywords: site.keywords,
    applicationName: site.title,
    authors: [{ name: site.author.name }],
    alternates: {
      types: { 'application/rss+xml': '/feed.xml' },
      languages: Object.fromEntries(
        locales.map((item) => [htmlLangOf(item), sitePath(item)]),
      ),
    },
    openGraph: {
      type: 'website',
      siteName: site.title,
      title: site.title,
      description: site.description,
      locale: htmlLangOf(locale),
    },
    twitter: {
      card: 'summary_large_image',
      title: site.title,
      description: site.description,
    },
    icons: {
      icon: [
        { url: '/favicon.ico' },
        { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: PropsWithChildren<{ params: Promise<{ locale: string }> }>) {
  const { locale } = await params
  if (!isSupportedLocale(locale)) notFound()

  setRequestLocale(locale)

  const messages = await getMessages()
  const t = await getTranslations({ locale, namespace: 'common' })
  const site = getSiteConfig(locale)
  const theme = getThemeConfig(locale)
  const pages = await getPages(locale)
  const nav = getNavigation(locale)

  // 独立页面可声明 nav: true，自动并入页头导航（排在配置项之前）
  const pageNav = pages
    .filter((page) => page.nav)
    .map((page) => ({ title: page.title, href: `/${page.slug}` }))

  return (
    <html
      className="m-0 h-full p-0 font-sans"
      lang={htmlLangOf(locale)}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript theme={theme} />
        <link href="/fonts/misans.css" rel="stylesheet" />
        {locale === 'ko' && <link href="/fonts/kopub.css" rel="stylesheet" />}
      </head>
      <body className="m-0 h-full p-0 font-sans antialiased">
        <NextIntlClientProvider
          locale={locale}
          messages={messages}
          timeZone={defaultTimeZone}
        >
          <PaperPanelFilters />
          <SiteHeader
            nav={[...nav, ...pageNav].filter(
              (item, index, list) =>
                list.findIndex((other) => other.href === item.href) === index,
            )}
            searchLabel={t('search_title')}
            siteTitle={site.title}
          />
          <div className="min-h-[60vh]">{children}</div>
          <SiteFooter site={site} theme={theme} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
