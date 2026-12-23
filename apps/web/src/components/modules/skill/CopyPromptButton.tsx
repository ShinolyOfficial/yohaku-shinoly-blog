'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

/** 复制技能提示词：优先用剪贴板 API，非安全上下文回落到 textarea。 */
export const CopyPromptButton = ({
  text,
  label,
  copiedLabel,
}: {
  text: string
  label: string
  copiedLabel: string
}) => {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.append(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }

    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }, [text])

  return (
    <button
      className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] px-3.5 py-1.5 text-label-12 text-neutral-7 transition-colors hover:border-accent/40 hover:text-accent dark:border-white/[0.08]"
      onClick={handleCopy}
      type="button"
    >
      <i
        aria-hidden
        className={copied ? 'i-mingcute-check-line' : 'i-mingcute-copy-line'}
      />
      {copied ? copiedLabel : label}
    </button>
  )
}
