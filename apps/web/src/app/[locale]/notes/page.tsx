import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { NoteListClient } from '~/components/modules/note/NoteListClient'
import { getNoteList, getSiteConfig } from '~/lib/content/loader'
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
    title: t('page_title_notes'),
    description: t('page_description_notes', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/notes/` },
  }
}

export default async function NotesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const notes = await getNoteList(locale)

  return (
    <WiderContainer>
      <NoteListClient
        labels={{
          title: t('page_title_notes'),
          count: t('notes_count', { count: '{count}' }),
          empty: t('notes_empty'),
          loadMore: t('says_load_more'),
          allLoaded: t('says_all_loaded'),
          letter: t('note_letter', { nid: '{nid}' }),
          readFull: t('note_read_full'),
        }}
        locale={locale}
        notes={notes}
      />
    </WiderContainer>
  )
}
