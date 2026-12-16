import type { PropsWithChildren } from 'react'

import { clsxm } from '~/lib/cn'

export const NormalContainer = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) => (
  <div
    className={clsxm(
      'mx-auto mt-14 max-w-3xl px-2 lg:mt-[80px] lg:px-0 2xl:max-w-4xl',
      '[&_header.prose]:mb-[80px]',
      className,
    )}
  >
    {children}
  </div>
)

export const WiderContainer = ({
  children,
  className,
}: PropsWithChildren<{ className?: string }>) => (
  <div
    className={clsxm(
      'mx-auto mt-14 max-w-5xl px-2 lg:mt-[80px] lg:px-0 2xl:max-w-6xl',
      '[&_header.prose]:mb-[80px]',
      className,
    )}
  >
    {children}
  </div>
)
