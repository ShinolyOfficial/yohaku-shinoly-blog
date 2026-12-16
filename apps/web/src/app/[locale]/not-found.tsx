import { getTranslations } from 'next-intl/server'

import { Link } from '~/i18n/navigation'

export default async function NotFound() {
  const t = await getTranslations('common')

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-6 text-center">
      <div className="font-mono text-caption-10 uppercase tracking-[0.3em] text-neutral-4">
        404
      </div>
      <h1 className="mt-5 font-serif text-title-28 text-neutral-9">
        {t('notfound_title')}
      </h1>
      <p className="mt-3 max-w-[36ch] text-copy-13 leading-relaxed text-neutral-6">
        {t('notfound_description')}
      </p>
      <Link
        className="mt-8 text-label-12 text-accent yohaku-link--underline"
        href="/"
      >
        {t('back_home')}
      </Link>
    </div>
  )
}
