import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { Comments } from '~/components/modules/comment/Comments'
import { Toc } from '~/components/modules/post/Toc'
import { Link } from '~/i18n/navigation'
import { locales } from '~/i18n/config'
import {
  getCategory,
  getCommentsConfig,
  getPost,
  getPosts,
  getSiteConfig,
} from '~/lib/content/loader'
import { formatDate, isoDayOf } from '~/lib/format'
import { pathPrefix, routes } from '~/lib/route'

export const dynamicParams = false

export const generateStaticParams = async () => {
  const groups = await Promise.all(
    locales.map(async (locale) => {
      const posts = await getPosts(locale)
      return posts.map((post) => ({
        locale,
        category: post.category,
        slug: post.slug,
      }))
    }),
  )
  return groups.flat()
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>
}): Promise<Metadata> => {
  const { locale, category, slug } = await params
  const post = await getPost(locale, category, slug)
  if (!post) return {}

  const site = getSiteConfig(locale)
  const url = `${site.url}${pathPrefix(locale)}${routes.post(post)}`

  return {
    title: post.title,
    description: post.summary,
    keywords: post.keywords,
    alternates: { canonical: `${pathPrefix(locale)}${routes.post(post)}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.summary,
      url,
      publishedTime: post.date,
      modifiedTime: post.updated,
      tags: post.tags,
      images: post.cover ? [{ url: new URL(post.cover, site.url).toString() }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
    },
  }
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>
}) {
  const { locale, category, slug } = await params
  setRequestLocale(locale)

  const post = await getPost(locale, category, slug)
  if (!post) notFound()

  const t = await getTranslations({ locale, namespace: 'common' })
  const site = getSiteConfig(locale)
  const comments = getCommentsConfig()
  const categoryInfo = await getCategory(locale, post.category)
  const siblings = await getPosts(locale)
  const index = siblings.findIndex(
    (item) => item.category === post.category && item.slug === post.slug,
  )
  const prev = siblings[index + 1]
  const next = siblings[index - 1]

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated,
    image: post.cover ? [new URL(post.cover, site.url).toString()] : undefined,
    keywords: post.tags,
    wordCount: post.wordCount,
    articleSection: categoryInfo?.name ?? post.category,
    author: { '@type': 'Person', name: site.author.name },
    mainEntityOfPage: `${site.url}${pathPrefix(locale)}${routes.post(post)}`,
  }

  return (
    <NormalContainer className="lg:max-w-[56rem]">
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-14">
        <article className="min-w-0">
          <header className="mb-8">
            <div className="flex items-center gap-2 text-label-12">
              <Link
                className="text-accent yohaku-link--underline"
                href={routes.category(post.category)}
              >
                {categoryInfo?.name ?? post.category}
              </Link>
              <span className="text-neutral-4">/</span>
              <time className="text-neutral-5" dateTime={isoDayOf(post.date)}>
                {formatDate(post.date, locale)}
              </time>
              <span className="text-neutral-4">·</span>
              <span className="text-neutral-5">
                {t('reading_time', { minutes: post.readingTimeMinutes })}
              </span>
            </div>

            <h1 className="mt-3 text-balance font-serif text-title-28 leading-snug text-neutral-9 lg:text-[2.1rem]">
              {post.title}
            </h1>

            {post.summary && (
              <p className="mt-4 text-copy-14 leading-[1.8] text-neutral-6">
                {post.summary}
              </p>
            )}

            {post.cover && (
              <img
                alt=""
                className="mt-7 w-full rounded object-cover"
                loading="lazy"
                src={post.cover}
              />
            )}

            {post.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Link
                    className="rounded-full bg-neutral-2 px-2.5 py-1 text-label-12 text-neutral-7 transition-colors hover:bg-accent/10 hover:text-accent"
                    href={routes.tag(tag)}
                    key={tag}
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}
          </header>

          <div
            className="prose prose-neutral max-w-none dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />

          {(prev || next) && (
            <nav className="mt-16 grid gap-4 border-t border-dashed border-black/[0.08] pt-6 sm:grid-cols-2 dark:border-white/[0.08]">
              {prev ? (
                <Link
                  className="group text-copy-13 text-neutral-6 transition-colors hover:text-accent"
                  href={routes.post(prev)}
                >
                  <span className="block text-caption-10 uppercase tracking-[1.2px] text-neutral-4">
                    ← Prev
                  </span>
                  <span className="mt-1 block text-neutral-8 group-hover:text-accent">
                    {prev.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link
                  className="group text-right text-copy-13 text-neutral-6 transition-colors hover:text-accent"
                  href={routes.post(next)}
                >
                  <span className="block text-caption-10 uppercase tracking-[1.2px] text-neutral-4">
                    Next →
                  </span>
                  <span className="mt-1 block text-neutral-8 group-hover:text-accent">
                    {next.title}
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

        <aside className="hidden xl:block">
          <div className="sticky top-28">
            <Toc headings={post.headings} title={t('toc_title')} />
            <div className="mt-8 border-t border-black/[0.06] pt-4 text-label-12 text-neutral-4 dark:border-white/[0.08]">
              <time dateTime={isoDayOf(post.updated)}>
                {t('updated_on')} {formatDate(post.updated, locale)}
              </time>
            </div>
          </div>
        </aside>
      </div>
    </NormalContainer>
  )
}
