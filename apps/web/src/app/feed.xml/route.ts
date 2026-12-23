import { defaultLocale } from '~/i18n/config'
import { getPosts, getSiteConfig } from '~/lib/content/loader'
import { pathPrefix, routes } from '~/lib/route'

export const dynamic = 'force-static'

const escapeXml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

/**
 * 构建期产出 RSS。静态导出下这是一次性生成的普通文件，
 * 线上不需要任何 RSS 运行时。
 */
export const GET = async () => {
  const site = getSiteConfig()
  const posts = await getPosts(defaultLocale)
  const feedUrl = `${site.url}/feed.xml`

  const items = posts
    .map((post) => {
      const url = `${site.url}${pathPrefix(defaultLocale)}${routes.post(post)}`
      const categories = [post.category, ...post.tags]
        .map((name) => `      <category>${escapeXml(name)}</category>`)
        .join('\n')

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description>${escapeXml(post.summary)}</description>
${categories}
      <content:encoded><![CDATA[${post.html}]]></content:encoded>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.title)}</title>
    <link>${escapeXml(`${site.url}${pathPrefix(defaultLocale)}/`)}</link>
    <description>${escapeXml(site.description)}</description>
    <language>${defaultLocale}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`

  return new Response(xml, {
    headers: { 'content-type': 'application/xml; charset=utf-8' },
  })
}
