import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'

import { defaultLocale, defaultTimeZone } from './config'
import { routing } from './routing'

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : defaultLocale

  const messages = (await import(`../messages/${locale}/index.ts`)).default

  return { locale, messages, timeZone: defaultTimeZone }
})
