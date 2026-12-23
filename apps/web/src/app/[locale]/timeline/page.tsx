import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { TimelineClient } from '~/components/modules/timeline/TimelineClient'
import { getSiteConfig, getTimeline } from '~/lib/content/loader'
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
    title: t('page_title_timeline'),
    description: t('page_description_timeline', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/timeline/` },
  }
}

export default async function TimelinePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const entries = await getTimeline(locale)

  return (
    <NormalContainer>
      <TimelineClient
        entries={entries}
        labels={{
          title: t('page_title_timeline'),
          all: t('timeline_type_all'),
          post: t('timeline_type_post'),
          note: t('timeline_type_note'),
          say: t('timeline_type_say'),
          count: t('timeline_count', { count: '{count}' }),
          empty: t('timeline_empty'),
        }}
        locale={locale}
      />
    </NormalContainer>
  )
}
