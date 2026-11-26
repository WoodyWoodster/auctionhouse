import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_VARIANT } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { SPACE } from '@/theme/tokens'
import type { DepartmentOption } from './browse-facets'
import { departmentLabel, DepartmentRow } from './department-row'

const COLLAPSED_COUNT = 5

interface DepartmentFacetProps {
  options: readonly DepartmentOption[]
  onSelect: (verticalId: string) => void
}

export function DepartmentFacet({ options, onSelect }: DepartmentFacetProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  if (options.length === 0) {
    return null
  }
  const isCollapsible = options.length > COLLAPSED_COUNT
  const shown =
    isCollapsible && !isExpanded ? options.slice(0, COLLAPSED_COUNT) : options

  return (
    <View style={{ gap: SPACE.sm }}>
      <AppText variant="titleSm">Department</AppText>
      <View>
        <Separator />
        {shown.map((option) => (
          <Pressable
            key={option.id}
            accessibilityRole="link"
            accessibilityLabel={departmentLabel(option)}
            onPress={() => onSelect(option.id)}
          >
            {({ pressed }) => <DepartmentRow option={option} pressed={pressed} />}
          </Pressable>
        ))}
      </View>
      {isCollapsible ? (
        <Button
          label={
            isExpanded
              ? 'Show fewer departments'
              : `Show all ${options.length} departments`
          }
          variant={BUTTON_VARIANT.quiet}
          onPress={() => setIsExpanded(!isExpanded)}
          style={{ alignSelf: 'flex-start', marginLeft: -SPACE.sm }}
        />
      ) : null}
    </View>
  )
}
