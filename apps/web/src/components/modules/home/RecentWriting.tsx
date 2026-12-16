import { Link } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import type { Category, PostMeta } from '~/lib/content/types'
import { formatDate } from '~/lib/format'
import { routes } from '~/lib/route'

/** 首页「近期写作」：沿用源站的编号 + 竖线排版。 */
export const RecentWriting = ({
  posts,
  categories,
  locale,
  eyebrow,
  title,
}: {
  posts: PostMeta[]
  categories: Category[]
  locale: string
  eyebrow: string
  title: string
}) => {
  if (!posts.length) return null

  const items = posts.slice(0, 5)

  return (
    <div>
      <div className="mb-5 lg:mb-6">
        <div className="text-caption-10 uppercase tracking-[1.5px] text-neutral-5">
          {eyebrow}
        </div>
        <h2 className="mt-1.5 font-serif text-title-20 tracking-[2px] text-neutral-7 lg:text-title-24">
          {title}
        </h2>
      </div>

      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-2 left-[18px] w-0.5 bg-border"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute left-[18px] top-2 h-[58%] w-0.5 bg-gradient-to-b from-accent to-transparent"
        />

        {items.map((post, index) => {
          const isFeatured = index === 0
          const category =
            categories.find((item) => item.slug === post.category)?.name ??
            post.category

          return (
            <div className="relative py-4 pl-10" key={`${post.category}/${post.slug}`}>
              <span
                className={clsxm(
                  'absolute left-[19px] top-4 -translate-x-1/2 bg-paper px-1 text-label-12 font-medium tabular-nums tracking-[0.5px]',
                  isFeatured ? 'text-accent' : 'text-neutral-6',
                )}
              >
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="text-label-12 text-neutral-6">
                <Link
                  className="transition-colors hover:text-accent"
                  href={routes.category(post.category)}
                >
                  {category}
                </Link>
                {' · '}
                <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
              </div>

              <Link className="mt-2 block" href={routes.post(post)}>
                <h3
                  className={clsxm(
                    'text-pretty break-words text-neutral-9 transition-colors [word-break:normal] hover:text-accent',
                    isFeatured
                      ? 'text-title-20 font-medium leading-normal'
                      : 'text-copy-14 font-normal',
                  )}
                >
                  {post.title}
                </h3>
                {isFeatured && post.summary && (
                  <p className="mt-2.5 text-copy-13 leading-[1.8] text-neutral-7">
                    {post.summary}
                  </p>
                )}
              </Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}
