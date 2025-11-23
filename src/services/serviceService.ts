import axios from 'axios'
import type ServiceEntity from '../interfaces/serviceEntity'
import type { PaginatedResponse } from '@/interfaces/PaginatedResponse'
import type { CartEntity } from '@/interfaces/CartEntity'

export default new class serviceService {
  public async getPage(page: number, pageSize: number): Promise<PaginatedResponse<ServiceEntity>> {
    const response = await axios.get('/api/services/getPaginated', {
      params: { page, pageSize }
    })
    return response.data
  }

  public async addToCart(userId: string, serviceId: string, quantity: number = 1): Promise<string> {
    const response = await axios.post('/api/services/addToCart', {
      userId: userId,
      serviceId: serviceId,
      quantity : quantity
    })
    return response.data.cartId as string
  }

  public async getCart(userId: string): Promise<CartEntity> {
    const response = await axios.get('/api/services/getCart', { params: { userId } })
    return response.data as CartEntity
  } 
  public async removeFromCart(userId: string, serviceId: string): Promise<void> {
    await axios.delete('/api/services/removeFromCart', {
    params: { userId, serviceId }
  })
  }
}
