import type { CartItemEntity } from "./CartItemEntity"
export interface CartEntity {
  cartId: string
  userId: string
  createdAt: string
  modifiedAt?: string | null
  items: CartItemEntity[]
}