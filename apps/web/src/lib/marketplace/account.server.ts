import { API_PATH } from './api-paths'
import { getAuthed } from './api.server'
import { readAccountBody, readSellerBody } from './read'
import type { Account } from './types'

export async function findAccount(): Promise<Account | null> {
  const account = await getAuthed(API_PATH.account, readAccountBody)
  return account.signedIn ? account.value : null
}

export async function loadAccount(): Promise<Account | null> {
  try {
    return await findAccount()
  } catch {
    return null
  }
}

export async function loadOwnSellerId(): Promise<string | null> {
  try {
    const seller = await getAuthed(API_PATH.seller, readSellerBody)
    return seller.signedIn ? (seller.value?.id ?? null) : null
  } catch {
    return null
  }
}
