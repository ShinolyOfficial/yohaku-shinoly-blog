import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'

import { WiderContainer } from '~/components/layout/Container'
import { Link } from '~/i18n/navigation'
import { getProjectList, getSiteConfig } from '~/lib/content/loader'
import type { ProjectMeta } from '~/lib/content/types'
import { formatYearMonth } from '~/lib/format'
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
    title: t('page_title_projects'),
    description: t('page_description_projects', { siteName: site.title }),
    alternates: { canonical: `${pathPrefix(locale)}/projects/` },
  }
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'common' })
  const projects = await getProjectList(locale)

  const mid = Math.ceil(projects.length / 2)
  const left = projects.slice(0, mid)
  const right = projects.slice(mid)

  return (
    <WiderContainer>
      <div className="font-mono">
        <header className="mb-8 flex items-baseline gap-3">
          <span className="text-label-12 tracking-[2px] text-neutral-6">
            {t('page_title_projects')}
          </span>
          <span className="text-label-12 text-neutral-6">—</span>
          <span className="text-label-12 text-neutral-6">
            {t('projects_count', { count: projects.length })}
          </span>
        </header>

        {projects.length === 0 && (
          <p className="py-16 text-center text-copy-13 text-neutral-5">
            {t('projects_empty')}
          </p>
        )}

        <div className="hidden gap-14 lg:grid lg:grid-cols-2">
          <ProjectColumn items={left} locale={locale} visit={t('projects_visit')} />
          <ProjectColumn items={right} locale={locale} visit={t('projects_visit')} />
        </div>

        <div className="lg:hidden">
          <ProjectColumn items={projects} locale={locale} visit={t('projects_visit')} />
        </div>
      </div>
    </WiderContainer>
  )
}

const ProjectColumn = ({
  items,
  locale,
  visit,
}: {
  items: ProjectMeta[]
  locale: string
  visit: string
}) => (
  <div>
    {items.map((project, index) => (
      <ProjectRow
        isLast={index === items.length - 1}
        key={project.slug}
        locale={locale}
        project={project}
        visit={visit}
      />
    ))}
  </div>
)

const ProjectRow = ({
  project,
  locale,
  isLast,
  visit,
}: {
  project: ProjectMeta
  locale: string
  isLast: boolean
  visit: string
}) => (
  <div
    className={`group relative -mx-3 rounded-md px-3 py-3 transition-colors hover:bg-accent/6 ${
      isLast ? '' : 'mb-4 border-b border-neutral-2'
    }`}
  >
    <Link
      aria-label={project.name}
      className="absolute inset-0 rounded-md"
      href={routes.project(project.slug)}
      prefetch={false}
    />

    <div className="pointer-events-none flex items-center gap-2">
      <span className="text-copy-14 font-medium text-neutral-9 transition-colors group-hover:text-accent">
        {project.name}
      </span>
      {project.status && (
        <span className="rounded-sm bg-neutral-2 px-1.5 py-0.5 text-caption-10 text-neutral-6">
          {project.status}
        </span>
      )}
      <span className="ml-auto shrink-0 text-label-12 tabular-nums text-neutral-6">
        {formatYearMonth(project.date, locale)}
      </span>
    </div>

    {project.description && (
      <p className="pointer-events-none mt-1.5 text-copy-13 leading-relaxed text-neutral-7 transition-colors group-hover:text-neutral-8">
        {project.description}
      </p>
    )}

    <div className="mt-2 flex flex-wrap items-center gap-2 text-label-12">
      {project.tags.map((tag) => (
        <span
          className="pointer-events-none rounded-full bg-neutral-2 px-2 py-0.5 text-neutral-6"
          key={tag}
        >
          {tag}
        </span>
      ))}
      {project.url && (
        <a
          className="relative z-1 ml-auto text-accent yohaku-link--underline"
          href={project.url}
          rel="noreferrer"
          target="_blank"
        >
          {visit} ↗
        </a>
      )}
    </div>
  </div>
)
