import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { Link } from '~/i18n/navigation'
import { getSiteConfig, getTags } from '~/lib/content/loader'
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
    title: t('page_title_tags'),
    description: t('page_description_tags', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/tags/` },
  }
}

export default async function TagsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const tags = await getTags(locale)

  return (
    <WiderContainer>
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Index
      </div>
      <h1 className="mt-2.5 text-title-28 font-normal text-neutral-9">
        {t('page_title_tags')}
      </h1>

      <div className="mt-10 flex flex-wrap gap-2.5">
        {tags.map((tag) => (
          <Link
            className="group inline-flex items-baseline gap-2 rounded-full border border-black/[0.06] px-3.5 py-1.5 text-copy-13 text-neutral-8 transition-colors hover:border-accent/30 hover:text-accent dark:border-white/[0.06]"
            href={routes.tag(tag.name)}
            key={tag.name}
          >
            <span>{tag.name}</span>
            <span className="text-label-12 tabular-nums text-neutral-5 group-hover:text-accent/70">
              {tag.count}
            </span>
          </Link>
        ))}
      </div>
    </WiderContainer>
  )
}
