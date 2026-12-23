import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { PostListClient } from '~/components/modules/post/PostListClient'
import { locales } from '~/i18n/config'
import { pathPrefix } from '~/lib/route'
import {
  getCategories,
  getPosts,
  getSiteConfig,
  getTags,
} from '~/lib/content/loader'

export const dynamicParams = false

export const generateStaticParams = async () => {
  const groups = await Promise.all(
    locales.map(async (locale) =>
      (await getTags(locale)).map((tag) => ({
        locale,
        name: encodeURIComponent(tag.name),
      })),
    ),
  )
  return groups.flat()
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string; name: string }>
}): Promise<Metadata> => {
  const { locale, name } = await params
  const site = getSiteConfig(locale)
  const decoded = decodeURIComponent(name)

  return {
    title: `#${decoded}`,
    description: `${site.title} · ${decoded}`,
    alternates: { canonical: `${pathPrefix(locale)}/tags/${name}/` },
  }
}

export default async function TagDetailPage({
  params,
}: {
  params: Promise<{ locale: string; name: string }>
}) {
  const { locale, name } = await params
  setRequestLocale(locale)

  const tagName = decodeURIComponent(name)
  const t = await getTranslations({ locale, namespace: 'common' })
  const posts = (await getPosts(locale)).filter((post) =>
    post.tags.includes(tagName),
  )
  const tags = await getTags(locale)
  if (!tags.some((tag) => tag.name === tagName)) notFound()

  const categories = await getCategories(locale)

  return (
    <WiderContainer>
      <div className="mb-8">
        <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
          Tag
        </div>
        <h1 className="mt-2.5 font-serif text-title-28 font-normal text-neutral-9">
          #{tagName}
        </h1>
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
        posts={posts}
      />
    </WiderContainer>
  )
}
