import { API_PATH, readVisitorBody } from '@auctionhouse/api-client'
import type { Visitor } from '@auctionhouse/api-client'
import { getPublic } from './api.server'

export async function loadVisitor(): Promise<Visitor | null> {
  try {
    return await getPublic(API_PATH.regions, readVisitorBody)
  } catch {
    return null
  }
}
