import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { Comments } from '~/components/modules/comment/Comments'
import { Link } from '~/i18n/navigation'
import { locales } from '~/i18n/config'
import {
  getCommentsConfig,
  getNote,
  getNotes,
  getSiteConfig,
} from '~/lib/content/loader'
import { formatDate, isoDayOf } from '~/lib/format'
import { pathPrefix, routes } from '~/lib/route'

export const dynamicParams = false

export const generateStaticParams = async () => {
  const groups = await Promise.all(
    locales.map(async (locale) =>
      (await getNotes(locale)).map((note) => ({ locale, slug: note.slug })),
    ),
  )
  return groups.flat()
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> => {
  const { locale, slug } = await params
  const note = await getNote(locale, slug)
  if (!note) return {}

  const site = getSiteConfig(locale)
  const url = `${site.url}${pathPrefix(locale)}${routes.note(note.slug)}`

  return {
    title: note.title,
    description: note.summary,
    alternates: { canonical: `${pathPrefix(locale)}${routes.note(note.slug)}` },
    openGraph: {
      type: 'article',
      title: note.title,
      description: note.summary,
      url,
      publishedTime: note.date,
      modifiedTime: note.updated,
    },
  }
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const note = await getNote(locale, slug)
  if (!note) notFound()

  const t = await getTranslations({ locale, namespace: 'common' })
  const comments = getCommentsConfig()
  const siblings = await getNotes(locale)
  const index = siblings.findIndex((item) => item.slug === note.slug)
  const older = siblings[index + 1]
  const newer = siblings[index - 1]
  const meta = [note.topic, note.mood, note.weather].filter(
    (item): item is string => Boolean(item),
  )

  return (
    <NormalContainer className="lg:max-w-[48rem]">
      <article className="min-w-0">
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-label-12 text-neutral-5">
            <Link
              className="text-accent yohaku-link--underline"
              href={routes.notes}
            >
              {t('page_title_notes')}
            </Link>
            <span className="text-neutral-4">/</span>
            <time dateTime={isoDayOf(note.date)}>
              {formatDate(note.date, locale)}
            </time>
            <span className="text-neutral-4">·</span>
            <span className="uppercase tracking-[0.16em]">
              {t('note_letter', { nid: note.nid })}
            </span>
          </div>

          <h1 className="mt-3 text-balance font-serif text-title-28 leading-snug text-neutral-9 lg:text-[2.1rem]">
            {note.title}
          </h1>

          {note.summary && (
            <p className="mt-4 text-copy-14 leading-[1.8] text-neutral-6">
              {note.summary}
            </p>
          )}

          {meta.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 text-caption-10 uppercase tracking-[0.16em] text-neutral-6">
              {meta.map((part) => (
                <span
                  className="rounded-full bg-neutral-2 px-2.5 py-0.5"
                  key={part}
                >
                  {part}
                </span>
              ))}
            </div>
          )}

          {note.cover && (
            <img
              alt=""
              className="mt-7 w-full rounded object-cover"
              loading="lazy"
              src={note.cover}
            />
          )}
        </header>

        <div
          className="prose prose-neutral max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: note.html }}
        />

        {(newer || older) && (
          <nav className="mt-16 grid gap-4 border-t border-dashed border-black/[0.08] pt-6 sm:grid-cols-2 dark:border-white/[0.08]">
            {older ? (
              <Link
                className="group text-copy-13 text-neutral-6 transition-colors hover:text-accent"
                href={routes.note(older.slug)}
              >
                <span className="block text-caption-10 uppercase tracking-[1.2px] text-neutral-4">
                  ← {t('note_prev')}
                </span>
                <span className="mt-1 block text-neutral-8 group-hover:text-accent">
                  {older.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {newer && (
              <Link
                className="group text-right text-copy-13 text-neutral-6 transition-colors hover:text-accent"
                href={routes.note(newer.slug)}
              >
                <span className="block text-caption-10 uppercase tracking-[1.2px] text-neutral-4">
                  {t('note_next')} →
                </span>
                <span className="mt-1 block text-neutral-8 group-hover:text-accent">
                  {newer.title}
                </span>
              </Link>
            )}
          </nav>
        )}

        <Comments
          config={comments}
          labels={{
            disabled: t('comments_disabled'),
            failed: t('comments_failed'),
            loading: t('comments_loading'),
            title: t('comments_title'),
          }}
        />
      </article>
    </NormalContainer>
  )
}
