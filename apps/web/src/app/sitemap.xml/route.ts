import { locales } from '~/i18n/config'
import {
  getCategories,
  getNotes,
  getPages,
  getPosts,
  getProjects,
  getSays,
  getSiteConfig,
  getTags,
} from '~/lib/content/loader'
import { routes } from '~/lib/route'

export const dynamic = 'force-static'

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

type Entry = { path: string; lastModified: string; priority: number }

/** 构建期穷举所有路由，生成完整的 sitemap.xml。 */
export const GET = async () => {
  const site = getSiteConfig()
  const entries: Entry[] = []

  for (const locale of locales) {
    const posts = await getPosts(locale)
    const pages = await getPages(locale)
    const categories = await getCategories(locale)
    const tags = await getTags(locale)
    const notes = await getNotes(locale)
    const projects = await getProjects(locale)
    const latest = posts[0]?.updated ?? new Date().toISOString()

    entries.push(
      { path: `/${locale}/`, lastModified: latest, priority: 1 },
      { path: `/${locale}/posts/`, lastModified: latest, priority: 0.9 },
      { path: `/${locale}/notes/`, lastModified: notes[0]?.updated ?? latest, priority: 0.7 },
      { path: `/${locale}/says/`, lastModified: getSays()[0]?.date ?? latest, priority: 0.6 },
      { path: `/${locale}/timeline/`, lastModified: latest, priority: 0.6 },
      { path: `/${locale}/projects/`, lastModified: projects[0]?.date ?? latest, priority: 0.6 },
      { path: `/${locale}/friends/`, lastModified: latest, priority: 0.5 },
      { path: `/${locale}/archive/`, lastModified: latest, priority: 0.5 },
      { path: `/${locale}/categories/`, lastModified: latest, priority: 0.6 },
      { path: `/${locale}/tags/`, lastModified: latest, priority: 0.6 },
    )

    for (const note of notes) {
      entries.push({
        path: `/${locale}${routes.note(note.slug)}/`,
        lastModified: note.updated,
        priority: 0.7,
      })
    }
    for (const project of projects) {
      entries.push({
        path: `/${locale}${routes.project(project.slug)}/`,
        lastModified: project.date,
        priority: 0.5,
      })
    }

    for (const post of posts) {
      entries.push({
        path: `/${locale}${routes.post(post)}/`,
        lastModified: post.updated,
        priority: 0.8,
      })
    }
    for (const page of pages) {
      entries.push({
        path: `/${locale}/${page.slug}/`,
        lastModified: page.updated ?? latest,
        priority: 0.5,
      })
    }
    for (const category of categories) {
      entries.push({
        path: `/${locale}/categories/${category.slug}/`,
        lastModified: latest,
        priority: 0.5,
      })
    }
    for (const tag of tags) {
      entries.push({
        path: `/${locale}/tags/${encodeURIComponent(tag.name)}/`,
        lastModified: latest,
        priority: 0.3,
      })
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(`${site.url}${entry.path}`)}</loc>
    <lastmod>${new Date(entry.lastModified).toISOString()}</lastmod>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`

  return new Response(xml, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  })
}
