import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { ThinkingListClient } from '~/components/modules/thinking/ThinkingListClient'
import { getSiteConfig, getThinking } from '~/lib/content/loader'
import { pathPrefix } from '~/lib/route'

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => {
  const { locale } = await params
  const site = getSiteConfig(locale)
  const t = await getTranslations({ locale, namespace: 'common' })

  return {
    title: t('page_title_thinking'),
    description: t('page_description_thinking', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/thinking/` },
  }
}

export default async function ThinkingPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const site = getSiteConfig(locale)
  const items = await getThinking()

  return (
    <WiderContainer>
      <ThinkingListClient
        authorName={site.author.name}
        items={items}
        labels={{
          title: t('page_title_thinking'),
          subtitle: t('page_description_thinking', { siteName: site.title }),
          empty: t('thinking_empty'),
          loadMore: t('says_load_more'),
          allLoaded: t('says_all_loaded'),
        }}
        locale={locale}
      />
    </WiderContainer>
  )
}
