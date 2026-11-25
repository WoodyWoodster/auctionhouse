import { createServerFn } from '@tanstack/react-start'
import { listingPath } from '#/lib/site'
import { loadOwnSellerId } from './account.server'
import { API_PATH } from './api-paths'
import { absoluteUrl, findPublic } from './api.server'
import { BRAND_ATTRIBUTE_KEY, listingDetails } from './attributes'
import {
  attributesInCategory,
  categoryTrail,
  findCategory,
  findGrade,
  findVertical,
  gradeListing,
} from './catalogue'
import { loadCatalogue } from './catalogue.server'
import { readListingBody, readShopBody } from './read'
import { productStructuredData } from './structured-data'
import type { ListingPage } from './types'

export const getListingPage = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(async ({ data }): Promise<ListingPage | null> => {
    const found = await findPublic(API_PATH.listing(data), readListingBody)
    if (found === null) {
      return null
    }
    const [catalogue, shop, ownSellerId] = await Promise.all([
      loadCatalogue(),
      findPublic(API_PATH.shop(found.sellerId), readShopBody),
      loadOwnSellerId(),
    ])
    const listing = gradeListing(catalogue, found)
    const category = findCategory(catalogue, listing.categoryId)
    const imageUrls = listing.images.map((image) => absoluteUrl(image.url))
    const brand = listing.attributes[BRAND_ATTRIBUTE_KEY]
    return {
      listing,
      shareImageUrl: imageUrls[0] ?? null,
      vertical: findVertical(catalogue, listing.verticalId),
      trail: category === null ? [] : categoryTrail(catalogue, category),
      conditionDescription:
        findGrade(catalogue, listing.verticalId, listing.conditionGrade)
          ?.description ?? null,
      details:
        category === null
          ? []
          : listingDetails(
              attributesInCategory(catalogue, category),
              listing.attributes,
            ),
      shop,
      isOwnListing: ownSellerId === found.sellerId,
      structuredData: productStructuredData({
        listing,
        url: absoluteUrl(listingPath(listing.id)),
        imageUrls,
        category: category?.name ?? null,
        brand: brand === undefined ? null : String(brand),
        sellerName: shop?.displayName ?? null,
      }),
    }
  })
