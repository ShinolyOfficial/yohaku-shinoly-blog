import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { SayListClient } from '~/components/modules/say/SayListClient'
import { getSays, getSiteConfig } from '~/lib/content/loader'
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
    title: t('page_title_says'),
    description: t('page_description_says', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/says/` },
  }
}

export default async function SaysPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const says = getSays()

  return (
    <WiderContainer>
      <SayListClient
        labels={{
          title: t('page_title_says'),
          count: t('says_count', { count: '{count}' }),
          empty: t('says_empty'),
          loadMore: t('says_load_more'),
          allLoaded: t('says_all_loaded'),
        }}
        locale={locale}
        says={says}
      />
    </WiderContainer>
  )
}
