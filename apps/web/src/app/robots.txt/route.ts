import { getSiteConfig } from '~/lib/content/loader'

export const dynamic = 'force-static'

export const GET = () => {
  const site = getSiteConfig()

  const body = `User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
