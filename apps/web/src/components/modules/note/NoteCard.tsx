import {
  PaperPanelSurface,
  paperPanelHostClassName,
} from '~/components/layout/PaperPanel'
import { Link } from '~/i18n/navigation'
import { clsxm } from '~/lib/cn'
import type { NoteMeta } from '~/lib/content/types'
import { formatDate } from '~/lib/format'
import { routes } from '~/lib/route'

/**
 * 手记卡片：沿用源站的纸面卡片（Letter 编号 + 阅读全文），
 * 年份与日期由列表页的年份分组负责，卡片本身只呈现内容。
 */
export const NoteCard = ({
  note,
  locale,
  letterLabel,
  readFullLabel,
}: {
  note: NoteMeta
  locale: string
  letterLabel: string
  readFullLabel: string
}) => {
  const meta = [note.topic, note.mood, note.weather].filter(
    (item): item is string => Boolean(item),
  )

  return (
    <Link className="group block" href={routes.note(note.slug)}>
      <article
        className={clsxm(
          paperPanelHostClassName,
          'rounded-[3px] transition-transform duration-150 group-hover:-translate-y-0.5',
        )}
      >
        <PaperPanelSurface />
        <div className="px-5 pb-4 pt-3.5">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-caption-10 uppercase tracking-[0.16em] text-neutral-6">
            <time dateTime={note.date}>{formatDate(note.date, locale)}</time>
            {meta.map((part) => (
              <span className="flex items-center gap-2" key={part}>
                <span
                  aria-hidden
                  className="size-[3px] rounded-full bg-neutral-6/60"
                />
                {part}
              </span>
            ))}
          </div>

          <h3 className="m-0 text-copy-16 font-medium leading-snug tracking-tight text-neutral-9 transition-colors group-hover:text-accent">
            {note.title}
          </h3>

          {note.summary && (
            <p className="mt-1 line-clamp-2 text-copy-13 leading-relaxed text-neutral-7">
              {note.summary}
            </p>
          )}

          <div className="mt-2.5 flex items-baseline justify-between gap-4 border-t border-[rgba(60,40,20,0.06)] pt-2 dark:border-white/[0.05]">
            <span className="text-caption-10 uppercase tracking-[0.22em] text-[#b09a78] dark:text-[#8a7860]">
              {letterLabel.replace('{nid}', note.nid)}
            </span>
            <span className="text-label-12 italic tracking-[0.03em] text-[#8c6239] transition-opacity group-hover:opacity-70 dark:text-[#d4a574]">
              {readFullLabel} →
            </span>
          </div>
        </div>
      </article>
    </Link>
  )
}
