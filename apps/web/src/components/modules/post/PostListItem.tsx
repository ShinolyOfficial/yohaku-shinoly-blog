import { Link } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import type { Category, PostMeta } from '~/lib/content/types'
import { formatDate } from '~/lib/format'
import { routes } from '~/lib/route'

const TAG_VISIBLE_BUDGET = 24
const CJK_RE = /[\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/
const weighTag = (s: string) =>
  Array.from(s).reduce((n, c) => n + (CJK_RE.test(c) ? 2 : 1), 0)

const partitionTags = (tags: string[]) => {
  let used = 0
  const visible: string[] = []
  for (const tag of tags) {
    const cost = weighTag(tag) + 2
    if (used + cost > TAG_VISIBLE_BUDGET && visible.length > 0) break
    visible.push(tag)
    used += cost
  }
  return { visible, hiddenCount: tags.length - visible.length }
}

/**
 * 文章列表条目。保留源站的行内元信息排版（时间 / 分类 / 标签）；
 * 整行可点由覆盖式 Link 提供，元信息里的小链接单独可点（避免 a 套 a）。
 */
export const PostListItem = ({
  post,
  category,
  locale,
}: {
  post: PostMeta
  category?: Category
  locale: string
}) => {
  const { visible, hiddenCount } = partitionTags(post.tags)

  return (
    <div
      className={clsxm(
        'group relative my-1 -mx-4 rounded-lg px-4 py-3.5',
        'transition-all duration-250',
        'hover:-translate-y-px hover:bg-white/70 hover:shadow-[0_2px_12px_rgba(0,0,0,0.04),0_0_0_1px_rgba(0,0,0,0.03)]',
        'dark:hover:bg-white/5',
      )}
    >
      <Link
        aria-label={post.title}
        className="absolute inset-0 rounded-lg"
        href={routes.post(post)}
        prefetch={false}
      />

      <div className="pointer-events-none flex items-baseline gap-2">
        <h3 className="text-copy-16 font-medium text-neutral-9">{post.title}</h3>
        {post.pinned && (
          <span className="rounded-sm bg-accent/10 px-1.5 py-0.5 text-caption-10 text-accent">
            PIN
          </span>
        )}
      </div>

      {post.summary && (
        <p className="pointer-events-none mt-1 line-clamp-1 text-copy-13 leading-normal text-neutral-6">
          {post.summary}
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-label-12">
        <span className="pointer-events-none whitespace-nowrap text-neutral-5">
          <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
        </span>
        <Link
          className="relative z-1 ml-1.5 whitespace-nowrap text-accent yohaku-link--underline"
          href={routes.category(post.category)}
        >
          {category?.name ?? post.category}
        </Link>
        {visible.length > 0 && (
          <>
            <span className="pointer-events-none text-neutral-4">/</span>
            {visible.map((tag, index) => (
              <span className="flex items-center gap-2" key={tag}>
                <Link
                  className="relative z-1 whitespace-nowrap text-accent yohaku-link--underline"
                  href={routes.tag(tag)}
                >
                  {tag}
                </Link>
                {index < visible.length - 1 && (
                  <span className="pointer-events-none text-neutral-4">,</span>
                )}
              </span>
            ))}
            {hiddenCount > 0 && (
              <span className="pointer-events-none whitespace-nowrap tabular-nums text-neutral-4">
                +{hiddenCount}
              </span>
            )}
          </>
        )}
        <span className="pointer-events-none ml-auto hidden text-neutral-4 tabular-nums sm:inline">
          {post.readingTimeMinutes} min
        </span>
      </div>
    </div>
  )
}
