import { defaultLocale } from '~/i18n/config'
import { getPages, getPosts, getSiteConfig } from '~/lib/content/loader'
import { pathPrefix, routes } from '~/lib/route'

export const dynamic = 'force-static'

/**
 * llms.txt：给大模型读的站点摘要（https://llmstxt.org 形式）。
 * 同样是构建期产出的纯文本。
 */
export const GET = async () => {
  const site = getSiteConfig()
  const posts = await getPosts(defaultLocale)
  const pages = await getPages(defaultLocale)

  const body = `# ${site.title}

> ${site.description}

- Site: ${site.url}
- Feed: ${site.url}/feed.xml
- Sitemap: ${site.url}/sitemap.xml

## Pages

${pages
  .map(
    (page) =>
      `- [${page.title}](${site.url}${pathPrefix(defaultLocale)}/${page.slug}/)`,
  )
  .join('\n')}

## Posts

${posts
  .map(
    (post) =>
      `- [${post.title}](${site.url}${pathPrefix(defaultLocale)}${routes.post(post)}): ${post.summary}`,
  )
  .join('\n')}
`

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
