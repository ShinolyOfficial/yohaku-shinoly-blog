import type { TocHeading } from '~/lib/content/types'

/** 文章目录：构建期从标题树生成，纯锚点，无 JS。 */
export const Toc = ({
  headings,
  title,
}: {
  headings: TocHeading[]
  title: string
}) => {
  const items = headings.filter((heading) => heading.depth === 2)
  if (items.length < 2) return null

  return (
    <nav aria-label={title} className="text-label-12">
      <div className="text-caption-10 uppercase tracking-[1.5px] text-neutral-5">
        {title}
      </div>
      <ul className="mt-3 space-y-1.5 border-l border-black/[0.06] pl-3 dark:border-white/[0.08]">
        {items.map((heading) => (
          <li key={heading.id}>
            <a
              className="block text-neutral-6 transition-colors hover:text-accent"
              href={`#${heading.id}`}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
