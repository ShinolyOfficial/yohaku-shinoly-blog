'use client'

import { useEffect, useRef, useState } from 'react'

import type { CommentsConfig } from '~/lib/content/types'
import { clsxm } from '~/lib/cn'

type Status = 'idle' | 'loading' | 'ready' | 'failed' | 'offline'

/**
 * 评论：默认关闭，开启后滚动到视口才加载，加载失败或离线只留一行轻提示。
 * - giscus：GitHub Discussions，脚本来自 giscus.app（评论模块豁免外部资源限制）
 * - twikoo：函数端点 + 本地自托管的 twikoo.min.js
 */
export const Comments = ({
  config,
  labels,
}: {
  config: CommentsConfig
  labels: { title: string; loading: string; failed: string; disabled: string }
}) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [visible, setVisible] = useState(false)

  const enabled = config.enable && config.provider !== 'none'

  useEffect(() => {
    if (!enabled || !hostRef.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(hostRef.current)
    return () => observer.disconnect()
  }, [enabled])

  useEffect(() => {
    if (!visible || !hostRef.current) return
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setStatus('offline')
      return
    }
    setStatus('loading')

    const el = hostRef.current
    const fail = () => setStatus('failed')

    if (config.provider === 'giscus') {
      const giscus = config.giscus
      if (!giscus?.repoId || !giscus.categoryId) {
        setStatus('failed')
        return
      }
      const script = document.createElement('script')
      script.src = 'https://giscus.app/client.js'
      script.async = true
      script.crossOrigin = 'anonymous'
      Object.entries({
        'data-repo': giscus.repo,
        'data-repo-id': giscus.repoId,
        'data-category': giscus.category,
        'data-category-id': giscus.categoryId,
        'data-mapping': giscus.mapping ?? 'pathname',
        'data-strict': giscus.strict ?? '0',
        'data-reactions-enabled': giscus.reactionsEnabled ?? '1',
        'data-emit-metadata': '0',
        'data-input-position': giscus.inputPosition ?? 'bottom',
        'data-theme':
          document.documentElement.dataset.theme === 'dark'
            ? (giscus.themeDark ?? 'dark')
            : (giscus.theme ?? 'light'),
        'data-lang': document.documentElement.lang || 'zh-CN',
        'data-loading': 'lazy',
      }).forEach(([key, value]) => script.setAttribute(key, value))
      script.onload = () => setStatus('ready')
      script.onerror = fail
      el.append(script)
      return
    }

    if (config.provider === 'twikoo') {
      const envId = config.twikoo?.envId
      if (!envId) {
        setStatus('failed')
        return
      }
      const boot = () => {
        const twikoo = (window as any).twikoo
        if (!twikoo) return fail()
        twikoo
          .init({
            envId,
            el,
            lang: config.twikoo?.lang,
            onCommentLoaded: () => setStatus('ready'),
          })
          ?.catch?.(fail)
      }

      if ((window as any).twikoo) {
        boot()
        return
      }

      const script = document.createElement('script')
      // 本地自托管，不走 CDN
      script.src = '/twikoo/twikoo.min.js'
      script.async = true
      script.onload = boot
      script.onerror = fail
      el.append(script)
    }
  }, [visible, config])

  if (!enabled) return null

  return (
    <section
      className="mt-20 border-t border-dashed border-black/[0.08] pt-8 dark:border-white/[0.08]"
      id="comments"
    >
      <h2 className="mb-5 text-caption-10 uppercase tracking-[1.5px] text-neutral-5">
        {labels.title}
      </h2>
      <div
        className={clsxm(
          'text-copy-13 text-neutral-6',
          status === 'ready' && 'hidden',
        )}
      >
        {status === 'loading' && <span>{labels.loading}</span>}
        {status === 'failed' && <span>{labels.failed}</span>}
        {status === 'offline' && <span>{labels.failed}</span>}
      </div>
      <div className="twikoo-host" ref={hostRef} />
    </section>
  )
}
