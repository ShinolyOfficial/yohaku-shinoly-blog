import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { Toc } from '~/components/modules/post/Toc'
import { locales } from '~/i18n/config'
import { getCommentsConfig, getPage, getPages } from '~/lib/content/loader'

import { Comments } from '~/components/modules/comment/Comments'
import { pathPrefix } from '~/lib/route'

export const dynamicParams = false

/** 独立页面：content/pages/*.md，路径为 /<slug>。 */
export const generateStaticParams = async () => {
  const groups = await Promise.all(
    locales.map(async (locale) =>
      (await getPages(locale)).map((page) => ({
        locale,
        slug: page.slug,
      })),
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
  const page = await getPage(locale, slug)
  if (!page) return {}

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `${pathPrefix(locale)}/${slug}/` },
  }
}

export default async function StandalonePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const page = await getPage(locale, slug)
  if (!page) notFound()

  const t = await getTranslations({ locale, namespace: 'common' })
  const comments = getCommentsConfig()

  return (
    <NormalContainer>
      <article className="min-w-0">
        <header className="mb-8">
          <h1 className="font-serif text-title-28 leading-snug text-neutral-9">
            {page.title}
          </h1>
          {page.description && (
            <p className="mt-3 text-copy-14 leading-[1.8] text-neutral-6">
              {page.description}
            </p>
          )}
        </header>

        <div
          className="prose prose-neutral max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: page.html }}
        />

        <div className="mt-14 hidden xl:block">
          <Toc headings={page.headings} title={t('toc_title')} />
        </div>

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
