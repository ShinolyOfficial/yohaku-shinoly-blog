import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { Link } from '~/i18n/navigation'
import { getSiteConfig, getSkills } from '~/lib/content/loader'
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
    title: t('page_title_skills'),
    description: t('page_description_skills', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/skills/` },
  }
}

export default async function SkillsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const skills = await getSkills()

  return (
    <WiderContainer>
      <div className="min-w-0">
        <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
          AI Skills
        </div>
        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="font-serif text-title-28 font-medium text-neutral-9">
            {t('page_title_skills')}
          </h1>
          <span className="text-label-12 text-neutral-6">{skills.length}</span>
        </div>
        <p className="mt-2 text-copy-14 leading-relaxed text-neutral-6">
          {t('skills_subtitle')}
        </p>

        {skills.length === 0 && (
          <p className="py-16 text-center text-copy-13 text-neutral-5">
            {t('skills_empty')}
          </p>
        )}

        <ul className="mt-9 list-none p-0">
          {skills.map((skill) => (
            <li key={skill.slug}>
              <Link
                className="group flex items-baseline justify-between gap-4 border-b border-dashed border-black/[0.08] py-4 transition-colors hover:text-accent dark:border-white/[0.08]"
                href={`/skills/${skill.slug}`}
              >
                <span className="min-w-0">
                  <span className="block font-serif text-copy-16 text-neutral-9 transition-colors group-hover:text-accent">
                    {skill.name}
                  </span>
                  {skill.description && (
                    <span className="mt-1 block text-label-12 leading-5 text-neutral-6">
                      {skill.description}
                    </span>
                  )}
                </span>
                <i
                  aria-hidden
                  className="i-mingcute-right-line mt-1 size-3.5 shrink-0 text-neutral-5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </WiderContainer>
  )
}
