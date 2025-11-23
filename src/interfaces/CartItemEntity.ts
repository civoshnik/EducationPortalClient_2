export interface CartItemEntity {
  cartItemId: string
  cartId: string
  serviceId: string
  quantity: number
  price: number
  service: {
    serviceId: string
    name: string
    price: number
    createdAt: string
    modifiedAt: string
  }
}