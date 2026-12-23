import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { Hero } from '~/components/modules/home/Hero'
import { RecentWriting } from '~/components/modules/home/RecentWriting'
import { Link } from '~/i18n/navigation'
import { getCategories, getPosts, getSiteConfig, getTags } from '~/lib/content/loader'
import { pathPrefix, routes } from '~/lib/route'

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => {
  const { locale } = await params
  const site = getSiteConfig(locale)

  return {
    alternates: {
      canonical: `${pathPrefix(locale)}/`,
    },
    openGraph: {
      url: `${pathPrefix(locale)}/`,
      title: site.title,
      description: site.description,
    },
  }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const [t, tHome] = await Promise.all([
    getTranslations({ locale, namespace: 'common' }),
    getTranslations({ locale, namespace: 'home' }),
  ])
  const site = getSiteConfig(locale)
  const posts = await getPosts(locale)
  const categories = await getCategories(locale)
  const tags = await getTags(locale)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: site.title,
    description: site.description,
    url: `${site.url}${pathPrefix(locale)}/`,
    author: { '@type': 'Person', name: site.author.name },
    inLanguage: locale,
  }

  return (
    <>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        type="application/ld+json"
      />
      <Hero
        labels={{
          avatar: t('aria_site_owner_avatar'),
          days: tHome('hero_stat_days'),
          posts: tHome('hero_stat_posts'),
          quote: tHome('hero_default_hitokoto'),
          words: tHome('hero_stat_words_unit'),
        }}
        posts={posts}
        site={site}
      />

      <div className="mx-auto mt-9 max-w-3xl px-6 lg:px-0">
        <RecentWriting
          categories={categories}
          eyebrow="Recent Writing"
          locale={locale}
          posts={posts}
          title={t('posts_heading')}
        />

        <div className="mt-14 grid gap-8 sm:grid-cols-2">
          <section>
            <h2 className="text-caption-10 uppercase tracking-[1.5px] text-neutral-5">
              {t('categories_title')}
            </h2>
            <ul className="mt-3 flex flex-col">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    className="flex items-baseline justify-between border-b border-dashed border-black/[0.06] py-2 text-copy-13 text-neutral-8 transition-colors hover:text-accent dark:border-white/[0.06]"
                    href={routes.category(category.slug)}
                  >
                    <span>{category.name}</span>
                    <span className="text-label-12 tabular-nums text-neutral-5">
                      {category.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-caption-10 uppercase tracking-[1.5px] text-neutral-5">
              {t('tags_title')}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {tags.slice(0, 16).map((tag) => (
                <li key={tag.name}>
                  <Link
                    className="inline-block rounded-full bg-neutral-2 px-2.5 py-1 text-label-12 text-neutral-7 transition-colors hover:bg-accent/10 hover:text-accent"
                    href={routes.tag(tag.name)}
                  >
                    {tag.name}
                    <span className="ml-1 tabular-nums text-neutral-5">
                      {tag.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-14 flex justify-center">
          <Link
            className="text-label-12 text-neutral-6 transition-colors hover:text-accent"
            href={routes.posts}
          >
            {t('page_title_archive')} →
          </Link>
        </div>
      </div>
    </>
  )
}
