import { Link } from '@tanstack/react-router'
import {
  ArrowRightIcon,
  BabyIcon,
  BikeIcon,
  BookOpenIcon,
  CarIcon,
  GemIcon,
  GuitarIcon,
  type LucideIcon,
  PaletteIcon,
  PawPrintIcon,
  PuzzleIcon,
  ScissorsIcon,
  ShirtIcon,
  SmartphoneIcon,
  SofaIcon,
  SwatchBookIcon,
  TagIcon,
} from 'lucide-react'
import type { Listing, Vertical } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

const DEPARTMENT_ICON: Readonly<Record<string, LucideIcon>> = {
  handmade: ScissorsIcon,
  fashion: ShirtIcon,
  'music-gear': GuitarIcon,
  electronics: SmartphoneIcon,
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

const FRAME_CLASS =
  'aspect-square w-24 shrink-0 overflow-hidden rounded-xl border bg-muted sm:aspect-16/10 sm:w-full'

interface VerticalTilesProps {
  verticals: readonly Vertical[]
  listings: readonly Listing[]
}

function coverPhoto(
  verticalId: string,
  listings: readonly Listing[],
): string | undefined {
  return listings.find(
    (listing) => listing.verticalId === verticalId && listing.images.length > 0,
  )?.images[0]?.url
}

export function VerticalTiles({ verticals, listings }: VerticalTilesProps) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5">
      {verticals.map((vertical) => {
        const photo = coverPhoto(vertical.id, listings)
        const Icon = DEPARTMENT_ICON[vertical.id] ?? TagIcon
        return (
          <li key={vertical.id}>
            <Link
              to={ROUTES.category}
              params={{ _splat: vertical.id }}
              className="group/tile flex h-full items-center gap-4 rounded-2xl border bg-card p-3 shadow-control transition-shadow duration-200 hover:shadow-card sm:flex-col sm:items-stretch sm:gap-0 sm:p-3"
            >
              {photo === undefined ? (
                <div
                  aria-hidden="true"
                  className={`${FRAME_CLASS} flex items-center justify-center bg-primary-soft text-primary`}
                >
                  <Icon className="size-8" />
                </div>
              ) : (
                <div className={FRAME_CLASS}>
                  <img
                    src={photo}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-300 ease-out group-hover/tile:scale-[1.04]"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1 sm:px-2 sm:pt-4 sm:pb-2">
                <h3 className="flex items-center justify-between gap-2 font-display text-lg leading-tight font-bold tracking-tight sm:text-xl">
                  {vertical.name}
                  <ArrowRightIcon
                    aria-hidden="true"
                    className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover/tile:translate-x-1 group-hover/tile:text-primary"
                  />
                </h3>
                <p className="mt-1 text-[0.9375rem] leading-snug text-muted-foreground">
                  {vertical.description}
                </p>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
