import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { SearchPanel } from '~/components/modules/search/SearchPanel'
import { buildSearchIndex } from '~/lib/search'

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'common' })

  return {
    title: t('search_title'),
    description: t('search_placeholder'),
    robots: { index: false, follow: true },
  }
}

/** 搜索：索引在构建期生成，页面本身不索引。 */
export default async function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const docs = await buildSearchIndex(locale)

  return (
    <NormalContainer>
      <SearchPanel
        docs={docs}
        labels={{
          placeholder: t('search_placeholder'),
          empty: t('search_empty'),
          hint: t('search_hint'),
          note: t('search_note'),
          page: t('search_page'),
        }}
      />
    </NormalContainer>
  )
}
