import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { Link } from '~/i18n/navigation'
import { getCategories, getSiteConfig } from '~/lib/content/loader'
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
    title: t('page_title_categories'),
    description: t('page_description_categories', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/categories/` },
  }
}

export default async function CategoriesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const categories = await getCategories(locale)

  return (
    <WiderContainer>
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Index
      </div>
      <h1 className="mt-2.5 text-title-28 font-normal text-neutral-9">
        {t('page_title_categories')}
      </h1>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            className="group relative rounded-lg border border-black/[0.06] px-5 py-4 transition-all hover:-translate-y-px hover:border-accent/20 hover:bg-white/60 dark:border-white/[0.06] dark:hover:bg-white/5"
            href={routes.category(category.slug)}
            key={category.slug}
          >
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-title-20 text-neutral-9 group-hover:text-accent">
                {category.name}
              </h2>
              <span className="text-label-12 tabular-nums text-neutral-5">
                {category.count}
              </span>
            </div>
            {category.description && (
              <p className="mt-2 text-copy-13 leading-relaxed text-neutral-6">
                {category.description}
              </p>
            )}
          </Link>
        ))}
      </div>
    </WiderContainer>
  )
}
