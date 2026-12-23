import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { PostListClient } from '~/components/modules/post/PostListClient'
import { locales } from '~/i18n/config'
import { pathPrefix } from '~/lib/route'
import {
  getCategories,
  getCategory,
  getPostsByCategory,
  getSiteConfig,
} from '~/lib/content/loader'

export const dynamicParams = false

export const generateStaticParams = async () => {
  const groups = await Promise.all(
    locales.map(async (locale) =>
      (await getCategories(locale)).map((category) => ({
        locale,
        slug: category.slug,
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
  const category = await getCategory(locale, slug)
  if (!category) return {}

  const site = getSiteConfig(locale)
  const t = await getTranslations({ locale, namespace: 'common' })

  return {
    title: category.name,
    description: category.description ?? t('page_description_categories', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/categories/${slug}/` },
  }
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const category = await getCategory(locale, slug)
  if (!category) notFound()

  const t = await getTranslations({ locale, namespace: 'common' })
  const posts = await getPostsByCategory(locale, slug)
  const categories = await getCategories(locale)

  return (
    <WiderContainer>
      <div className="mb-8">
        <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
          Category
        </div>
        <h1 className="mt-2.5 font-serif text-title-28 font-normal text-neutral-9">
          {category.name}
        </h1>
        {category.description && (
          <p className="mt-3 text-copy-13 text-neutral-6">{category.description}</p>
        )}
      </div>

      <PostListClient
        categories={categories}
        labels={{
          all: t('list_all'),
          empty: t('list_empty'),
          postsHeading: t('posts_heading'),
          sortNewest: t('sort_newest'),
          sortOldest: t('sort_oldest'),
          sortTitle: t('sort_title'),
          total: t('list_total', { count: '{count}' }),
        }}
        locale={locale}
        lockedCategory={slug}
        posts={posts}
      />
    </WiderContainer>
  )
}
