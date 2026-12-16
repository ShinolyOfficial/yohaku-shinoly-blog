import { locales } from '~/i18n/config'
import {
  getCategories,
  getPages,
  getPosts,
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
    const latest = posts[0]?.updated ?? new Date().toISOString()

    entries.push(
      { path: `/${locale}/`, lastModified: latest, priority: 1 },
      { path: `/${locale}/posts/`, lastModified: latest, priority: 0.9 },
      { path: `/${locale}/categories/`, lastModified: latest, priority: 0.6 },
      { path: `/${locale}/tags/`, lastModified: latest, priority: 0.6 },
    )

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
