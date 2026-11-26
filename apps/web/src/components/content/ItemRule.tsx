import { CheckIcon, type LucideIcon, XIcon } from 'lucide-react'
import { Heading } from '#/components/common/Heading'
import { cn } from '#/lib/utils'

export interface ItemRuleContent {
  name: string
  notAllowed: string
  allowed: string
}

interface RuleLineProps {
  icon: LucideIcon
  iconClassName: string
  label: string
  text: string
}

function RuleLine({ icon: Icon, iconClassName, label, text }: RuleLineProps) {
  return (
    <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3">
      <Icon
        aria-hidden="true"
        className={cn('mt-1 size-4 shrink-0', iconClassName)}
      />
      <div>
        <dt className="type-caption text-subtle">{label}</dt>
        <dd className="mt-0.5">{text}</dd>
      </div>
    </div>
  )
}

export function ItemRule({ rule }: { rule: ItemRuleContent }) {
  return (
    <li className="border-t py-5">
      <Heading level={3} size="sm">
        {rule.name}
      </Heading>
      <dl className="mt-3 flex flex-col gap-3">
        <RuleLine
          icon={XIcon}
          iconClassName="text-destructive"
          label="Not allowed"
          text={rule.notAllowed}
        />
        <RuleLine
          icon={CheckIcon}
          iconClassName="text-success"
          label="Allowed"
          text={rule.allowed}
        />
      </dl>
    </li>
  )
}
