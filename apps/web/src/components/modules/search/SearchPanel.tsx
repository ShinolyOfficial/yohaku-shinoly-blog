'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { Link, useRouter } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import type { SearchDoc } from '~/lib/content/types'

export interface SearchLabels {
  placeholder: string
  empty: string
  hint: string
  note: string
  page: string
}

const tokenize = (keyword: string) =>
  [...new Set(keyword.trim().toLowerCase().split(/\s+/).filter(Boolean))]

const escapeRegExp = (input: string) =>
  input.replaceAll(/[$()*+.?[\\\]^{|}]/g, '\\$&')

const snippetOf = (text: string, tokens: string[]) => {
  if (!tokens.length) return ''
  const lower = text.toLowerCase()
  const indexes = tokens
    .map((token) => lower.indexOf(token))
    .filter((index) => index !== -1)
  if (!indexes.length) return ''
  const start = Math.max(0, Math.min(...indexes) - 40)
  const end = Math.min(text.length, start + 140)
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${
    end < text.length ? '…' : ''
  }`
}

const Highlight = ({ text, tokens }: { text: string; tokens: string[] }) => {
  if (!tokens.length) return <>{text}</>

  const pattern = new RegExp(
    `(${tokens
      .slice()
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp)
      .join('|')})`,
    'gi',
  )

  return (
    <>
      {text.split(pattern).map((segment, index) =>
        tokens.includes(segment.toLowerCase()) ? (
          <mark
            className="rounded-[2px] bg-accent px-[1px] text-white"
            key={`${segment}-${index}`}
          >
            {segment}
          </mark>
        ) : (
          <span key={`${segment}-${index}`}>{segment}</span>
        ),
      )}
    </>
  )
}

/**
 * 搜索面板：索引在构建期生成、随页面注入，这里只做本地匹配与键盘导航。
 * 运行时不请求任何接口，因此离线也能用。
 */
export const SearchPanel = ({
  docs,
  labels,
}: {
  docs: SearchDoc[]
  labels: SearchLabels
}) => {
  const router = useRouter()
  const [keyword, setKeyword] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const tokens = useMemo(() => tokenize(keyword), [keyword])

  const results = useMemo(() => {
    if (!tokens.length) return []

    return docs
      .map((doc) => {
        const haystack = `${doc.title} ${doc.subtitle ?? ''} ${doc.text}`.toLowerCase()
        if (!tokens.every((token) => haystack.includes(token))) return null

        const titleHit = tokens.some((token) =>
          doc.title.toLowerCase().includes(token),
        )
        const position = Math.min(
          ...tokens.map((token) => {
            const index = doc.text.toLowerCase().indexOf(token)
            return index === -1 ? Number.MAX_SAFE_INTEGER : index
          }),
        )

        return { doc, score: titleHit ? 1 : 0, position }
      })
      .filter((item): item is { doc: SearchDoc; score: number; position: number } =>
        Boolean(item),
      )
      .sort((a, b) => b.score - a.score || a.position - b.position)
      .slice(0, 30)
      .map((item) => item.doc)
  }, [docs, tokens])

  useEffect(() => {
    setActiveIndex(0)
  }, [keyword])

  // 支持带 ?q= 的分享链接：挂载后读一次查询串（不参与首屏 SSR，避免闪烁）
  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get('q')
    if (query) setKeyword(query)
  }, [])

  const handleChange = useCallback((value: string) => {
    setKeyword(value)
    const next = value
      ? `${window.location.pathname}?q=${encodeURIComponent(value)}`
      : window.location.pathname
    window.history.replaceState(null, '', next)
  }, [])

  const open = useCallback(
    (index: number) => {
      const target = results[index]
      if (target) router.push(target.href)
    },
    [results, router],
  )

  return (
    <div className="min-h-[60vh] min-w-0">
      <div className="text-label-12 uppercase tracking-[4px] text-neutral-5">
        Search
      </div>

      <div className="mt-3 flex items-center gap-3 border-b border-black/[0.08] pb-3 dark:border-white/[0.08]">
        <i
          aria-hidden
          className="i-mingcute-search-line size-4 shrink-0 text-neutral-5"
        />
        <input
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          className="min-w-0 flex-1 bg-transparent py-1 text-title-24 leading-normal text-neutral-9 outline-none placeholder:text-neutral-5 [&::-webkit-search-cancel-button]:appearance-none"
          placeholder={labels.placeholder}
          type="search"
          value={keyword}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setActiveIndex((index) =>
                results.length ? (index + 1) % results.length : 0,
              )
            } else if (event.key === 'ArrowUp') {
              event.preventDefault()
              setActiveIndex((index) =>
                results.length
                  ? (index - 1 + results.length) % results.length
                  : 0,
              )
            } else if (event.key === 'Enter') {
              open(activeIndex)
            }
          }}
        />
        {keyword && (
          <button
            aria-label="Clear"
            className="shrink-0 text-neutral-5 transition-colors hover:text-neutral-8"
            type="button"
            onClick={() => handleChange('')}
          >
            <i aria-hidden className="i-mingcute-close-line size-4" />
          </button>
        )}
      </div>

      {tokens.length > 0 && (
        <p className="mt-2 text-label-12 text-neutral-5">
          {results.length > 0 ? `${results.length}` : labels.empty}
        </p>
      )}

      {!keyword && (
        <p className="py-16 text-center font-serif text-copy-13 italic text-neutral-5">
          {labels.hint}
        </p>
      )}

      {keyword && results.length === 0 && (
        <p className="py-16 text-center font-serif text-copy-13 italic text-neutral-5">
          {labels.empty}
        </p>
      )}

      <ul className="mt-4">
        {results.map((doc, index) => (
          <li className="relative" key={doc.id}>
            <div
              className={clsxm(
                'pointer-events-none absolute inset-0 rounded-[3px] transition-colors duration-150',
                activeIndex === index && 'bg-neutral-2',
              )}
            />
            <Link
              className="relative flex items-start justify-between gap-4 rounded-[3px] px-2 py-3"
              href={doc.href}
              onClick={() => setActiveIndex(index)}
              onMouseEnter={() => setActiveIndex(index)}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-copy-14 text-neutral-9">
                  <Highlight text={doc.title} tokens={tokens} />
                </span>
                <span className="mt-1 line-clamp-2 block text-label-12 leading-5 text-neutral-6">
                  <Highlight text={snippetOf(doc.text, tokens)} tokens={tokens} />
                </span>
              </span>
              <span className="mt-0.5 shrink-0 font-serif text-label-12 italic text-neutral-5">
                {doc.subtitle ??
                  (doc.type === 'note' ? labels.note : labels.page)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
