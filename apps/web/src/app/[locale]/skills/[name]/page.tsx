import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { CopyPromptButton } from '~/components/modules/skill/CopyPromptButton'
import { locales } from '~/i18n/config'
import { getSkill, getSkills } from '~/lib/content/loader'

export const dynamicParams = false

/** 技能不翻译：每个语言下生成同一组 slug。 */
export const generateStaticParams = async () => {
  const skills = await getSkills()
  return locales.flatMap((locale) =>
    skills.map((skill) => ({ locale, name: skill.slug })),
  )
}

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string; name: string }>
}): Promise<Metadata> => {
  const { name } = await params
  const skill = await getSkill(name)
  if (!skill) return {}

  return {
    title: skill.name,
    description: skill.description,
    // 技能内容不随语言变化，canonical 固定到无前缀路径，避免重复内容
    alternates: { canonical: `/skills/${skill.slug}/` },
  }
}

export default async function SkillPage({
  params,
}: {
  params: Promise<{ locale: string; name: string }>
}) {
  const { locale, name } = await params
  setRequestLocale(locale)

  const skill = await getSkill(name)
  if (!skill) notFound()

  const t = await getTranslations({ locale, namespace: 'common' })

  return (
    <NormalContainer>
      <article className="min-w-0">
        <header className="mb-10">
          <div className="text-label-12 uppercase tracking-wide text-accent">
            AI Skill
          </div>
          <h1 className="mt-3 font-serif text-title-28 font-medium text-neutral-10 md:text-display-36">
            {skill.name}
          </h1>
          {skill.description && (
            <p className="mt-4 text-copy-16 leading-relaxed text-neutral-8">
              {skill.description}
            </p>
          )}
          <div className="mt-6">
            <CopyPromptButton
              copiedLabel={t('skills_copied')}
              label={t('skills_copy')}
              text={skill.markdown}
            />
          </div>
        </header>

        <div
          className="prose prose-neutral max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: skill.html }}
        />

        <footer className="mt-16 border-t border-dashed border-black/[0.08] pt-6 text-label-12 text-neutral-7 dark:border-white/[0.08]">
          <a
            className="transition-colors hover:text-accent"
            href={`/skills/${skill.slug}/SKILL.md`}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t('skills_raw')} →
          </a>
        </footer>
      </article>
    </NormalContainer>
  )
}
