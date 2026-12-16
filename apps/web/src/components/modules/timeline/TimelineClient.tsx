'use client'

import { useMemo, useState } from 'react'

import { Link } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import type { TimelineEntry, TimelineEntryType } from '~/lib/content/types'
import { formatDayOfMonth, formatMonthName, ymdOf } from '~/lib/format'

type Filter = 'all' | TimelineEntryType

export interface TimelineLabels {
  title: string
  all: string
  post: string
  note: string
  say: string
  count: string
  empty: string
}

/**
 * 时间线：构建期把文章 / 手记 / 一言聚合好，客户端只负责类型筛选与
 * 按年、月分组。分组用的日期换算固定走 Asia/Shanghai，保证与预渲染一致。
 */
export const TimelineClient = ({
  entries,
  locale,
  labels,
}: {
  entries: TimelineEntry[]
  locale: string
  labels: TimelineLabels
}) => {
  const [filter, setFilter] = useState<Filter>('all')

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? entries
        : entries.filter((entry) => entry.type === filter),
    [entries, filter],
  )

  const years = useMemo(() => {
    const map = new Map<number, Map<number, TimelineEntry[]>>()
    for (const entry of filtered) {
      const { year, month } = ymdOf(entry.date)
      const months = map.get(year) ?? new Map<number, TimelineEntry[]>()
      const list = months.get(month) ?? []
      list.push(entry)
      months.set(month, list)
      map.set(year, months)
    }

    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, months]) => ({
        year,
        total: [...months.values()].reduce((sum, list) => sum + list.length, 0),
        months: [...months.entries()].sort((a, b) => b[0] - a[0]),
      }))
  }, [filtered])

  const chips: { key: Filter; label: string }[] = [
    { key: 'all', label: labels.all },
    { key: 'post', label: labels.post },
    { key: 'note', label: labels.note },
    { key: 'say', label: labels.say },
  ]

  return (
    <div className="min-w-0">
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Timeline
      </div>
      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-serif text-title-28 font-medium text-neutral-9">
          {labels.title}
        </h1>
        <div className="flex flex-wrap items-center gap-1.5">
          {chips.map((chip) => (
            <button
              className={clsxm(
                'rounded-full px-2.5 py-0.5 text-label-12 transition-colors',
                filter === chip.key
                  ? 'bg-accent/10 text-accent'
                  : 'bg-neutral-2 text-neutral-6 hover:text-neutral-9',
              )}
              key={chip.key}
              onClick={() => setFilter(chip.key)}
              type="button"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 text-label-12 text-neutral-6">
        {labels.count.replace('{count}', String(filtered.length))}
      </div>

      {filtered.length === 0 && (
        <p className="py-16 text-center text-copy-13 text-neutral-5">
          {labels.empty}
        </p>
      )}

      <div className="mt-10">
        {years.map(({ year, total, months }) => (
          <section className="mb-8" key={year}>
            <div className="mb-3 flex items-baseline">
              <span className="yohaku-tl-year">{year}</span>
              <span className="yohaku-tl-year-count">
                {labels.count.replace('{count}', String(total))}
              </span>
            </div>

            {months.map(([month, list]) => (
              <div key={`${year}-${month}`}>
                <div className="yohaku-tl-month" data-tl-in="">
                  {formatMonthName(month, locale)}
                </div>
                {list.map((entry) =>
                  entry.href ? (
                    <Link
                      className="yohaku-tl-item"
                      data-tl-in=""
                      href={entry.href}
                      key={entry.id}
                    >
                      <span className="yohaku-tl-date">
                        {formatDayOfMonth(entry.date)}
                      </span>
                      <span className="yohaku-tl-title">{entry.title}</span>
                      {entry.meta && entry.meta.length > 0 && (
                        <span className="yohaku-tl-meta">
                          {entry.meta.join(' · ')}
                        </span>
                      )}
                    </Link>
                  ) : (
                    <div className="yohaku-tl-item" data-tl-in="" key={entry.id}>
                      <span className="yohaku-tl-date">
                        {formatDayOfMonth(entry.date)}
                      </span>
                      <span className="yohaku-tl-title">{entry.title}</span>
                      {entry.meta && entry.meta.length > 0 && (
                        <span className="yohaku-tl-meta">
                          {entry.meta.join(' · ')}
                        </span>
                      )}
                    </div>
                  ),
                )}
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
