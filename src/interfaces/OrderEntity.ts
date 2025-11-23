export interface OrderEntity {
  orderId: string
  totalPrice: number
  status: string
  createdAt: string
  modifiedAt?: string
}