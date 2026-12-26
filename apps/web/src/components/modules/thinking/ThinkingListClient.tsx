'use client'

import { useState } from 'react'

import {
  PaperPanelSurface,
  paperPanelHostClassName,
} from '~/components/layout/PaperPanel'
import { clsxm } from '~/lib/cn'
import type { ThinkingEntry } from '~/lib/content/types'
import { formatDate } from '~/lib/format'

const PAGE_SIZE = 10

export interface ThinkingLabels {
  title: string
  subtitle: string
  empty: string
  loadMore: string
  allLoaded: string
}

/**
 * 思考：一条条纸片。点赞、评论、发布框都随登录一起删掉了，
 * 只剩「读」——因此这里只有列表与客户端「加载更多」。
 */
export const ThinkingListClient = ({
  items,
  authorName,
  labels,
  locale,
}: {
  items: ThinkingEntry[]
  authorName: string
  locale: string
  labels: ThinkingLabels
}) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const visible = items.slice(0, visibleCount)
  const hasMore = visibleCount < items.length

  return (
    <div className="min-w-0">
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Thinking
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-serif text-title-28 font-medium text-neutral-9">
          {labels.title}
        </h1>
        <span className="text-label-12 text-neutral-6">
          {items.length}
        </span>
      </div>
      <p className="mt-2 text-copy-14 leading-relaxed text-neutral-6">
        {labels.subtitle}
      </p>

      {items.length === 0 && (
        <p className="py-16 text-center text-copy-13 text-neutral-5">
          {labels.empty}
        </p>
      )}

      <ul className="mt-9 flex list-none flex-col gap-4 p-0">
        {visible.map((item) => (
          <li
            className={clsxm(paperPanelHostClassName, 'rounded-[3px]')}
            id={item.id}
            key={item.id}
          >
            <PaperPanelSurface variant="panel" />
            <div className="px-5 py-4">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-copy-14 font-medium text-neutral-9">
                  {authorName}
                </span>
                <time
                  className="font-sans text-label-12 tracking-[0.04em] text-neutral-5"
                  dateTime={item.date}
                >
                  {formatDate(item.date, locale)}
                </time>
                {item.tags?.map((tag) => (
                  <span
                    className="font-serif text-label-12 italic text-neutral-5"
                    key={tag}
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div
                className="prose prose-neutral mt-2 max-w-none text-copy-15 leading-[1.85] text-neutral-9 dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: item.html }}
              />

              {item.images && item.images.length > 0 && (
                <div
                  className={clsxm(
                    'mt-3 grid gap-2',
                    item.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1',
                  )}
                >
                  {item.images.map((src) => (
                    <img
                      alt=""
                      className="max-h-[420px] w-full rounded object-cover"
                      key={src}
                      loading="lazy"
                      src={src}
                    />
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>

      {items.length > 0 && (
        <div className="mt-8 flex justify-center">
          {hasMore ? (
            <button
              className="rounded-full border border-black/[0.08] px-4 py-1.5 text-label-12 text-neutral-7 transition-colors hover:border-accent/40 hover:text-accent dark:border-white/[0.08]"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              type="button"
            >
              {labels.loadMore}
            </button>
          ) : (
            <span className="text-caption-10 uppercase tracking-[0.18em] text-neutral-5">
              {labels.allLoaded}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
