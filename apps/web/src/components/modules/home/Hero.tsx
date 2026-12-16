import Image from 'next/image'

import type { PostMeta, SiteConfig } from '~/lib/content/types'
import { clsxm } from '~/lib/cn'

const Stat = ({ value, label }: { value: number | string; label: string }) => (
  <span>
    {value} {label}
  </span>
)

/** 首页 Hero：沿用 yohaku 的居中构图（纸面辉光 + 头像 + 标题 + 统计）。 */
export const Hero = ({
  site,
  posts,
  labels,
}: {
  site: SiteConfig
  posts: PostMeta[]
  labels: {
    posts: string
    words: string
    days: string
    quote: string
    avatar: string
  }
}) => {
  const title = site.hero?.title ?? site.title
  const description = site.hero?.subtitle ?? site.description

  const totalWords = posts.reduce((sum, post) => sum + post.wordCount, 0)
  const firstPost = posts.at(-1)
  const days = firstPost
    ? Math.max(
        1,
        Math.floor(
          (Date.now() - new Date(firstPost.date).getTime()) / 86_400_000,
        ),
      )
    : 0

  const isCjk = !/^[a-z]/i.test(title)

  return (
    <div className="relative mx-auto min-w-0 max-w-[1400px] px-6 lg:px-12 xl:px-16 2xl:px-24">
      {/* 纸面辉光：静态中心光 */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[42%] -z-10 size-[250px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,240,210,0.15)_0%,transparent_55%)] lg:size-[450px] dark:bg-[radial-gradient(ellipse,rgba(180,200,255,0.08)_0%,transparent_55%)]"
      />

      <div className="flex min-h-[80vh] flex-col items-center justify-center py-16">
        <div className="flex-1" />

        {site.author.avatar && (
          <div className="mb-8">
            <Image
              alt={labels.avatar}
              className="size-20 rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] lg:size-28 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
              height={112}
              priority
              src={site.author.avatar}
              width={112}
            />
          </div>
        )}

        <h1
          className={clsxm(
            'text-center font-normal leading-relaxed text-neutral-9',
            isCjk
              ? 'font-serif text-[2rem] tracking-[0.14em] lg:text-[2.75rem] lg:leading-snug'
              : 'text-title-24 lg:text-[2.5rem] lg:leading-snug',
          )}
        >
          {title}
        </h1>

        <div className="mt-4 text-center text-caption-10 uppercase tracking-[1.2px] text-neutral-5 lg:text-label-12 lg:tracking-[1.5px]">
          {description}
        </div>

        <div className="flex-[1.5]" />

        <div className="text-center">
          <div className="min-h-[1.5em] max-w-[65ch] font-serif text-label-12 italic text-neutral-5">
            「{site.motto ?? labels.quote}」
          </div>
          <div className="mt-2.5 flex justify-center gap-3 text-caption-10 tracking-wide text-neutral-4">
            <Stat label={labels.posts} value={posts.length} />
            <span>·</span>
            <Stat
              label={labels.words}
              value={Math.round(totalWords / 1000) / 10 || 0}
            />
            <span>·</span>
            <Stat label={labels.days} value={days} />
          </div>
        </div>

        <div className="mb-8 mt-7 flex flex-wrap justify-center gap-3 text-label-12">
          {(site.author.social ?? []).map((link) => (
            <a
              className="text-neutral-6 transition-colors hover:text-accent"
              href={link.href}
              key={link.href}
              rel="noreferrer"
              target="_blank"
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
