import { Heading } from '#/components/common/Heading'
import {
  type ContentSectionDef,
  sectionHeadingId,
  sectionLabel,
} from './content-pages'

interface ContentSectionProps {
  section: ContentSectionDef
  index: number
  isNumbered: boolean
}

export function ContentSection({
  section,
  index,
  isNumbered,
}: ContentSectionProps) {
  const headingId = sectionHeadingId(section.id)

  return (
    <section
      id={section.id}
      aria-labelledby={headingId}
      className={index === 0 ? 'mt-8' : 'mt-10 border-t pt-8'}
    >
      <Heading id={headingId} level={2} size="lg">
        {sectionLabel(section, index, isNumbered)}
      </Heading>
      <div className="mt-4 flex flex-col gap-4">
        <section.Body />
      </div>
    </section>
  )
}
