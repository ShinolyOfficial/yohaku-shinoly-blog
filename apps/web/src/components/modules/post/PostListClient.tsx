'use client'

import { useMemo, useState } from 'react'

import { clsxm } from '~/lib/cn'
import type { Category, PostMeta } from '~/lib/content/types'

import { PostListItem } from './PostListItem'

type SortKey = 'newest' | 'oldest' | 'title'

const PAGE_SIZE = 8

export interface PostListLabels {
  postsHeading: string
  total: string
  empty: string
  all: string
  sortNewest: string
  sortOldest: string
  sortTitle: string
}

/**
 * 列表的分页 / 排序 / 分类筛选全部在客户端完成：
 * 静态导出没有 searchParams 服务端读取，数据在构建期一次性注入。
 */
export const PostListClient = ({
  posts,
  categories,
  locale,
  lockedCategory,
  labels,
}: {
  posts: PostMeta[]
  categories: Category[]
  locale: string
  lockedCategory?: string
  labels: PostListLabels
}) => {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<SortKey>('newest')
  const [category, setCategory] = useState<string | null>(
    lockedCategory ?? null,
  )

  const filtered = useMemo(() => {
    const list = posts.filter((post) =>
      category ? post.category === category : true,
    )
    const sorted = [...list]
    switch (sort) {
      case 'oldest': {
        sorted.sort((a, b) => +new Date(a.date) - +new Date(b.date))
        break
      }
      case 'title': {
        sorted.sort((a, b) => a.title.localeCompare(b.title, locale))
        break
      }
      default: {
        sorted.sort((a, b) => +new Date(b.date) - +new Date(a.date))
      }
    }
    return sorted
  }, [posts, category, sort, locale])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const sorts: { key: SortKey; label: string }[] = [
    { key: 'newest', label: labels.sortNewest },
    { key: 'oldest', label: labels.sortOldest },
    { key: 'title', label: labels.sortTitle },
  ]

  return (
    <div className="min-w-0">
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Blog
      </div>
      <h1 className="mt-2.5 text-title-28 font-normal text-neutral-9">
        {labels.postsHeading}
      </h1>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] pb-3 dark:border-white/[0.06]">
        <span className="text-label-12 text-neutral-6">
          {labels.total.replace('{count}', String(filtered.length))}
        </span>

        <div className="flex flex-wrap items-center gap-3">
          {!lockedCategory && (
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterChip
                active={category === null}
                label={labels.all}
                onClick={() => {
                  setCategory(null)
                  setPage(1)
                }}
              />
              {categories
                .filter((item) => item.count > 0)
                .map((item) => (
                  <FilterChip
                    active={category === item.slug}
                    key={item.slug}
                    label={item.name}
                    onClick={() => {
                      setCategory(item.slug)
                      setPage(1)
                    }}
                  />
                ))}
            </div>
          )}

          <div className="flex items-center gap-1 text-label-12">
            {sorts.map((item) => (
              <button
                className={clsxm(
                  'rounded px-1.5 py-0.5 transition-colors',
                  sort === item.key
                    ? 'text-accent'
                    : 'text-neutral-5 hover:text-neutral-8',
                )}
                key={item.key}
                type="button"
                onClick={() => {
                  setSort(item.key)
                  setPage(1)
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2">
        {pageItems.map((post) => (
          <PostListItem
            category={categories.find((item) => item.slug === post.category)}
            key={`${post.category}/${post.slug}`}
            locale={locale}
            post={post}
          />
        ))}

        {pageItems.length === 0 && (
          <p className="py-16 text-center text-copy-13 text-neutral-5">
            {labels.empty}
          </p>
        )}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-8 flex items-center justify-center gap-1 text-label-12"
        >
          <PageButton
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <i aria-hidden className="i-mingcute-left-line size-3.5" />
          </PageButton>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map(
            (item) => (
              <button
                className={clsxm(
                  'size-7 rounded tabular-nums transition-colors',
                  item === currentPage
                    ? 'bg-accent/10 text-accent'
                    : 'text-neutral-6 hover:text-neutral-9',
                )}
                key={item}
                type="button"
                onClick={() => setPage(item)}
              >
                {item}
              </button>
            ),
          )}
          <PageButton
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            <i aria-hidden className="i-mingcute-right-line size-3.5" />
          </PageButton>
        </nav>
      )}
    </div>
  )
}

const FilterChip = ({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) => (
  <button
    className={clsxm(
      'rounded-full px-2.5 py-0.5 text-label-12 transition-colors',
      active
        ? 'bg-accent/10 text-accent'
        : 'bg-neutral-2 text-neutral-6 hover:text-neutral-9 dark:bg-neutral-2',
    )}
    type="button"
    onClick={onClick}
  >
    {label}
  </button>
)

const PageButton = ({
  disabled,
  onClick,
  children,
}: {
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) => (
  <button
    className={clsxm(
      'inline-flex size-7 items-center justify-center rounded text-neutral-6 transition-colors',
      disabled ? 'opacity-30' : 'hover:text-neutral-9',
    )}
    disabled={disabled}
    type="button"
    onClick={onClick}
  >
    {children}
  </button>
)
