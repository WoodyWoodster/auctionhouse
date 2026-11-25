import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { findAuthed, getAuthed } from './api.server'
import { readOrderDetailsBody, readOrdersBody } from './read'
import type { Authed, Order, OrderDetails } from './types'

export const getOrders = createServerFn({ method: 'GET' }).handler(
  (): Promise<Authed<Order[]>> => getAuthed(API_PATH.orders, readOrdersBody),
)

export const getOrder = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(
    ({ data }): Promise<Authed<OrderDetails | null>> =>
      findAuthed(API_PATH.order(data), readOrderDetailsBody),
  )
