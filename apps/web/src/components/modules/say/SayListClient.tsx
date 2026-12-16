'use client'

import { useState } from 'react'

import {
  PaperPanelSurface,
  paperPanelHostClassName,
} from '~/components/layout/PaperPanel'
import { clsxm } from '~/lib/cn'
import type { SayItem } from '~/lib/content/types'
import { formatDate } from '~/lib/format'

const PAGE_SIZE = 5

export interface SayListLabels {
  title: string
  count: string
  empty: string
  loadMore: string
  allLoaded: string
}

/** 一言：一遍排下去的纸片，客户端「加载更多」控制数量。 */
export const SayListClient = ({
  says,
  locale,
  labels,
}: {
  says: SayItem[]
  locale: string
  labels: SayListLabels
}) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const visible = says.slice(0, visibleCount)
  const hasMore = visibleCount < says.length

  return (
    <div className="min-w-0">
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Says
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-serif text-title-28 font-medium text-neutral-9">
          {labels.title}
        </h1>
        <span className="text-label-12 text-neutral-6">
          {labels.count.replace('{count}', String(says.length))}
        </span>
      </div>

      {says.length === 0 && (
        <p className="py-16 text-center text-copy-13 text-neutral-5">
          {labels.empty}
        </p>
      )}

      <div className="mt-10 gap-6 sm:columns-2 [&>*]:mb-6">
        {visible.map((say) => (
          <article
            className={clsxm(
              paperPanelHostClassName,
              'block break-inside-avoid rounded-[3px]',
            )}
            key={say.id}
          >
            <PaperPanelSurface variant="slip" />
            <div className="px-5 py-4">
              <time
                className="text-caption-10 uppercase tracking-[0.2em] text-[#b09a78] dark:text-[#8a7860]"
                dateTime={say.date}
              >
                {formatDate(say.date, locale)}
              </time>

              <p className="mt-2 whitespace-pre-line text-copy-15 leading-[1.9] text-neutral-8">
                {say.content}
              </p>

              {say.images && say.images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {say.images.map((src) => (
                    <img
                      alt=""
                      className="w-full rounded object-cover"
                      key={src}
                      loading="lazy"
                      src={src}
                    />
                  ))}
                </div>
              )}

              {say.source && (
                <div className="mt-3 text-label-12 text-neutral-5">
                  — {say.source}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {says.length > 0 && (
        <div className="mt-6 flex justify-center">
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
