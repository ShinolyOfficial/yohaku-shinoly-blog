import type { CSSProperties } from 'react'

import { clsxm } from '~/lib/cn'

/** 纸面裁切滤镜：给 paper-panel-surface 用（源于 yohaku 的纸感边缘）。 */
export const PaperPanelFilters = () => (
  <svg aria-hidden className="pointer-events-none absolute" height="0" width="0">
    <filter height="115%" id="paper-panel-deckle" width="110%" x="-5%" y="-5%">
      <feTurbulence
        baseFrequency="0.06"
        numOctaves={3}
        result="t"
        seed={9}
        type="fractalNoise"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="t"
        scale={5}
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>
)

export const paperPanelHostClassName = 'relative isolate'

export const PaperPanelSurface = ({
  className,
  variant = 'panel',
}: {
  className?: string
  variant?: 'panel' | 'slip'
}) => (
  <span
    aria-hidden
    className={clsxm(
      'pointer-events-none absolute inset-0 -z-10',
      'paper-panel-color',
      variant === 'panel'
        ? 'paper-panel-surface'
        : 'paper-slip shadow-paper-contact',
      className,
    )}
  />
)

export const InkStroke = ({
  className,
  style,
}: {
  className?: string
  style?: CSSProperties
}) => (
  <svg
    aria-hidden
    className={clsxm('pointer-events-none text-accent', className)}
    height="8"
    preserveAspectRatio="none"
    style={style}
    viewBox="0 0 38 8"
  >
    <path
      d="M2 5.2 C 9 3.4, 17 6.2, 25 4.1 S 33 3.6, 36 3"
      fill="none"
      opacity="0.9"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2.4"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
)
