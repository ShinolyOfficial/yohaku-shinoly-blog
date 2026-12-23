import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { Link } from '~/i18n/navigation'
import { getCategories, getPosts, getSiteConfig } from '~/lib/content/loader'
import { ymdOf } from '~/lib/format'
import { pathPrefix, routes } from '~/lib/route'

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => {
  const { locale } = await params
  const site = getSiteConfig(locale)
  const t = await getTranslations({ locale, namespace: 'common' })

  return {
    title: t('page_title_archive'),
    description: t('page_description_archive', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/archive/` },
  }
}

export default async function ArchivePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const [posts, categories] = await Promise.all([
    getPosts(locale),
    getCategories(locale),
  ])
  const categoryName = new Map(categories.map((item) => [item.slug, item.name]))

  const years = new Map<number, typeof posts>()
  for (const post of posts) {
    const { year } = ymdOf(post.date)
    years.set(year, [...(years.get(year) ?? []), post])
  }
  const grouped = [...years.entries()].sort((a, b) => b[0] - a[0])

  return (
    <NormalContainer>
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Archive
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-serif text-title-28 font-medium text-neutral-9">
          {t('page_title_archive')}
        </h1>
        <span className="text-label-12 text-neutral-6">
          {t('list_total', { count: posts.length })}
        </span>
      </div>

      {posts.length === 0 && (
        <p className="py-16 text-center text-copy-13 text-neutral-5">
          {t('list_empty')}
        </p>
      )}

      <div className="mt-10">
        {grouped.map(([year, items]) => (
          <section className="mb-8" key={year}>
            <div className="mb-3 flex items-baseline">
              <span className="yohaku-tl-year">{year}</span>
              <span className="yohaku-tl-year-count">
                {t('list_total', { count: items.length })}
              </span>
            </div>

            {items.map((post) => {
              const { month, day } = ymdOf(post.date)
              return (
                <Link
                  className="yohaku-tl-item"
                  data-tl-in=""
                  href={routes.post(post)}
                  key={`${post.category}/${post.slug}`}
                >
                  <span className="yohaku-tl-date w-[52px] whitespace-nowrap">
                    {String(month).padStart(2, '0')}/{String(day).padStart(2, '0')}
                  </span>
                  <span className="yohaku-tl-title">{post.title}</span>
                  <span className="yohaku-tl-meta">
                    {categoryName.get(post.category) ?? post.category}
                  </span>
                </Link>
              )
            })}
          </section>
        ))}
      </div>

      <div className="mt-6 flex justify-center border-t border-dashed border-black/[0.08] pt-6 dark:border-white/[0.08]">
        <Link
          className="font-mono text-label-12 text-neutral-6 transition-colors hover:text-accent"
          href={routes.posts}
        >
          {t('page_title_posts')} →
        </Link>
      </div>
    </NormalContainer>
  )
}
