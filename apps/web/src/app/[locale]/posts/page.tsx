import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { PostListClient } from '~/components/modules/post/PostListClient'
import { pathPrefix } from '~/lib/route'
import {
  getCategories,
  getPosts,
  getSiteConfig,
} from '~/lib/content/loader'

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => {
  const { locale } = await params
  const site = getSiteConfig(locale)
  const t = await getTranslations({ locale, namespace: 'common' })

  return {
    title: t('page_title_posts'),
    description: t('page_description_posts', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/posts/` },
  }
}

export default async function PostsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const posts = await getPosts(locale)
  const categories = await getCategories(locale)

  return (
    <WiderContainer>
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
