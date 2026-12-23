import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { NormalContainer } from '~/components/layout/Container'
import { Link } from '~/i18n/navigation'
import { locales } from '~/i18n/config'
import { getProject, getProjects } from '~/lib/content/loader'
import { formatYearMonth, isoDayOf } from '~/lib/format'
import { pathPrefix, routes } from '~/lib/route'

export const dynamicParams = false

export const generateStaticParams = async () => {
  const groups = await Promise.all(
    locales.map(async (locale) =>
      (await getProjects(locale)).map((project) => ({
        locale,
        slug: project.slug,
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
  const project = await getProject(locale, slug)
  if (!project) return {}

  return {
    title: project.name,
    description: project.description,
    alternates: { canonical: `${pathPrefix(locale)}${routes.project(project.slug)}` },
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const project = await getProject(locale, slug)
  if (!project) notFound()

  const t = await getTranslations({ locale, namespace: 'common' })

  return (
    <NormalContainer className="lg:max-w-[48rem]">
      <article className="min-w-0">
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-label-12 text-neutral-5">
            <Link
              className="text-accent yohaku-link--underline"
              href={routes.projects}
            >
              {t('page_title_projects')}
            </Link>
            <span className="text-neutral-4">/</span>
            <time dateTime={isoDayOf(project.date)}>
              {formatYearMonth(project.date, locale)}
            </time>
            {project.status && (
              <>
                <span className="text-neutral-4">·</span>
                <span>{project.status}</span>
              </>
            )}
          </div>

          <h1 className="mt-3 text-balance font-serif text-title-28 leading-snug text-neutral-9 lg:text-[2.1rem]">
            {project.name}
          </h1>

          {project.description && (
            <p className="mt-4 text-copy-14 leading-[1.8] text-neutral-6">
              {project.description}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3 text-label-12">
            {project.url && (
              <a
                className="text-accent yohaku-link--underline"
                href={project.url}
                rel="noreferrer"
                target="_blank"
              >
                {t('projects_visit')} ↗
              </a>
            )}
            {project.repo && (
              <a
                className="text-accent yohaku-link--underline"
                href={project.repo}
                rel="noreferrer"
                target="_blank"
              >
                {t('projects_source')} ↗
              </a>
            )}
            {project.tags.map((tag) => (
              <span
                className="rounded-full bg-neutral-2 px-2.5 py-1 text-neutral-7"
                key={tag}
              >
                {tag}
              </span>
            ))}
          </div>
        </header>

        <div
          className="prose prose-neutral max-w-none dark:prose-invert"
          dangerouslySetInnerHTML={{ __html: project.html }}
        />

        <div className="mt-16 border-t border-dashed border-black/[0.08] pt-6 text-label-12 text-neutral-5 dark:border-white/[0.08]">
          <Link
            className="transition-colors hover:text-accent"
            href={routes.projects}
          >
            ← {t('page_title_projects')}
          </Link>
        </div>
      </article>
    </NormalContainer>
  )
}
