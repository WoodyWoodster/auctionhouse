import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { getAuthed } from './api.server'
import { readCartBody } from './read'
import type { Authed, Cart } from './types'

export const getCart = createServerFn({ method: 'GET' }).handler(
  (): Promise<Authed<Cart>> => getAuthed(API_PATH.cart, readCartBody),
)
