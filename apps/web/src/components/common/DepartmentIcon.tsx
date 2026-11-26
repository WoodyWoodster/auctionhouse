import {
  BabyIcon,
  BikeIcon,
  BookOpenIcon,
  CarIcon,
  GemIcon,
  GuitarIcon,
  LaptopIcon,
  type LucideIcon,
  PaletteIcon,
  PawPrintIcon,
  PuzzleIcon,
  ScissorsIcon,
  ShirtIcon,
  SofaIcon,
  SwatchBookIcon,
  TagIcon,
} from 'lucide-react'

const ICON_STROKE = 1.5

const DEPARTMENT_ICON: Readonly<Record<string, LucideIcon>> = {
  handmade: ScissorsIcon,
  fashion: ShirtIcon,
  'music-gear': GuitarIcon,
  electronics: LaptopIcon,
  'home-garden': SofaIcon,
  'collectibles-art': PaletteIcon,
  'books-media': BookOpenIcon,
  'toys-games': PuzzleIcon,
  'sports-outdoors': BikeIcon,
  'jewelry-watches': GemIcon,
  'baby-kids': BabyIcon,
  'craft-supplies': SwatchBookIcon,
  pets: PawPrintIcon,
  'vehicle-parts': CarIcon,
}

interface DepartmentIconProps {
  verticalId: string
  className?: string
}

export function DepartmentIcon({ verticalId, className }: DepartmentIconProps) {
  const Icon = DEPARTMENT_ICON[verticalId] ?? TagIcon
  return (
    <Icon aria-hidden="true" strokeWidth={ICON_STROKE} className={className} />
  )
}
