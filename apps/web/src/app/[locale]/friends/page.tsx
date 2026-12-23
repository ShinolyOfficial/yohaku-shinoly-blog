import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import {
  PaperPanelSurface,
  paperPanelHostClassName,
} from '~/components/layout/PaperPanel'
import { clsxm } from '~/lib/cn'
import { getFriends, getSiteConfig } from '~/lib/content/loader'
import { renderMarkdown } from '~/lib/content/markdown'
import { pathPrefix } from '~/lib/route'

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> => {
  const { locale } = await params
  const site = getSiteConfig(locale)
  const t = await getTranslations({ locale, namespace: 'common' })

  return {
    title: t('page_title_friends'),
    description: t('page_description_friends', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/friends/` },
  }
}

export default async function FriendsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const friends = getFriends()
  const total = friends.groups.reduce(
    (sum, group) => sum + group.links.length,
    0,
  )
  const apply = friends.apply ? await renderMarkdown(friends.apply) : undefined

  return (
    <WiderContainer>
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="font-mono text-caption-10 uppercase tracking-[1.5px] text-neutral-6">
            Friends
          </div>
          <h1 className="mt-2.5 font-serif text-title-28 font-medium text-neutral-10 md:text-display-36">
            {t('page_title_friends')}
          </h1>
        </div>
        {total > 0 && (
          <div className="font-serif text-title-24 font-medium text-neutral-10 md:text-display-36">
            {t('friends_count', { count: total })}
          </div>
        )}
      </header>

      {total === 0 && (
        <p className="py-16 text-center text-copy-13 text-neutral-5">
          {t('friends_empty')}
        </p>
      )}

      <div className="mt-12 space-y-14">
        {friends.groups.map((group) => (
          <section key={group.name}>
            <div className="mb-5 flex items-baseline gap-4 border-b border-black/[0.06] pb-2 dark:border-white/[0.06]">
              <h2 className="font-serif text-title-24 font-medium text-neutral-9">
                {group.name}
              </h2>
              <span className="text-label-12 text-neutral-5">
                {t('friends_count', { count: group.links.length })}
              </span>
              {group.description && (
                <span className="ml-auto hidden text-label-12 text-neutral-6 sm:block">
                  {group.description}
                </span>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.links.map((link) => (
                <a
                  className={clsxm(
                    paperPanelHostClassName,
                    'group block rounded-[3px] transition-transform duration-150 hover:-translate-y-0.5',
                  )}
                  href={link.href}
                  key={link.href}
                  rel="noreferrer"
                  target="_blank"
                >
                  <PaperPanelSurface variant="slip" />
                  <div className="flex items-start gap-3 px-4 py-3.5">
                    {link.avatar ? (
                      <img
                        alt=""
                        className="size-10 shrink-0 rounded-[3px] object-cover"
                        loading="lazy"
                        src={link.avatar}
                      />
                    ) : (
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-[3px] bg-neutral-2 font-serif text-copy-16 text-neutral-7">
                        {Array.from(link.name)[0]}
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span className="truncate text-copy-15 font-medium text-neutral-9 transition-colors group-hover:text-accent">
                          {link.name}
                        </span>
                        <span className="text-caption-10 text-neutral-4">↗</span>
                      </div>
                      {link.description && (
                        <p className="mt-1 line-clamp-2 text-copy-13 leading-relaxed text-neutral-6">
                          {link.description}
                        </p>
                      )}
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>

      {apply && (
        <section className="mt-16 border-t border-dashed border-black/[0.08] pt-8 dark:border-white/[0.08]">
          <h2 className="font-mono text-caption-10 uppercase tracking-[1.5px] text-neutral-6">
            {t('friends_apply')}
          </h2>
          <div
            className="prose prose-neutral mt-4 max-w-none text-copy-13 dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: apply.html }}
          />
        </section>
      )}
    </WiderContainer>
  )
}
