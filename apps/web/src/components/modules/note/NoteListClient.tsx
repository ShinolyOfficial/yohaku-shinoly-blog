'use client'

import { useMemo, useState } from 'react'

import type { NoteMeta } from '~/lib/content/types'
import { ymdOf } from '~/lib/format'

import { NoteCard } from './NoteCard'

const PAGE_SIZE = 6

export interface NoteListLabels {
  title: string
  count: string
  empty: string
  loadMore: string
  allLoaded: string
  letter: string
  readFull: string
}

/**
 * 手记列表：按年份分组，客户端「加载更多」控制渲染数量。
 * 静态导出没有服务端分页，数据在构建期一次性注入。
 */
export const NoteListClient = ({
  notes,
  locale,
  labels,
}: {
  notes: NoteMeta[]
  locale: string
  labels: NoteListLabels
}) => {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const groups = useMemo(() => {
    const map = new Map<number, NoteMeta[]>()
    for (const note of notes.slice(0, visibleCount)) {
      const { year } = ymdOf(note.date)
      const bucket = map.get(year) ?? []
      bucket.push(note)
      map.set(year, bucket)
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0])
  }, [notes, visibleCount])

  const hasMore = visibleCount < notes.length

  return (
    <div className="min-w-0">
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Notes
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-title-28 font-normal text-neutral-9">
          {labels.title}
        </h1>
        <span className="text-label-12 text-neutral-6">
          {labels.count.replace('{count}', String(notes.length))}
        </span>
      </div>

      {notes.length === 0 && (
        <p className="py-16 text-center text-copy-13 text-neutral-5">
          {labels.empty}
        </p>
      )}

      <div className="mt-10 space-y-14">
        {groups.map(([year, items]) => (
          <section key={year}>
            <div className="mb-7 flex items-baseline gap-5 border-b border-[rgba(60,40,20,0.10)] pb-2.5 dark:border-white/[0.08]">
              <div>
                <div className="text-caption-10 uppercase tracking-[0.28em] text-[#b09a78] dark:text-[#8a7860]">
                  Anno
                </div>
                <div className="mt-0.5 font-serif text-display-36 font-medium leading-none tracking-tight text-neutral-9">
                  {year}
                </div>
              </div>
              <div className="flex-1 text-right text-caption-10 uppercase tracking-[0.18em] text-neutral-6">
                {labels.count.replace('{count}', String(items.length))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {items.map((note) => (
                <NoteCard
                  key={note.slug}
                  letterLabel={labels.letter}
                  locale={locale}
                  note={note}
                  readFullLabel={labels.readFull}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {notes.length > 0 && (
        <div className="mt-12 flex justify-center">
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
