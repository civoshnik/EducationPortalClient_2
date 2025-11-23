<template>
  <div class="services-page fade-in">
    <div class="header-bar">
      <h2 class="neon-title">🛠 Услуги CIVOSHNIK</h2>
      <el-button class="cart-icon" @click="openCart">
        В корзине - {{ totalItems }}
      </el-button>
    </div>

    <div class="services-grid">
      <el-card
        v-for="service in services"
        :key="service.serviceId"
        class="service-card"
        @click="openService(service)"
      >
        <h3>{{ service.name }}</h3>
        <h2>{{ service.price }} BYN</h2>
        <el-button type="primary" @click.stop="addToCart(service)">
          Добавить в корзину
        </el-button>
      </el-card>
    </div>

    <div class="pagination-bar">
      <el-pagination
        background
        layout="prev, pager, next"
        :current-page="currentPage"
        :page-size="pageSize"
        :total="total"
        @current-change="handlePageChange"
      />
    </div>

    <el-dialog v-model="cartVisible" title="Ваша корзина" width="520px" class="neon-dialog">
      <div v-if="!cart || cart.items.length === 0" class="empty-cart">Корзина пуста</div>
      <div v-else class="cart-list">
        <div v-for="item in cart.items" :key="item.cartItemId" class="cart-item">
          <div class="cart-name">{{ item.service.name }}</div>
          <div class="cart-qty">× {{ item.quantity }}</div>
          <el-button type="danger" size="small" @click="removeFromCart(item.serviceId)">✖</el-button>
        </div>
      </div>
      <template #footer>
        <div class="cart-footer">
          <span class="cart-total">💲 Общая сумма: {{ totalPrice }} BYN</span>
          <el-button type="success" :disabled="!cart || cart.items.length === 0" @click="submitOrder">
            🚀 Оформить заказ
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="serviceVisible" title="ℹ️ Описание услуги" width="520px" class="neon-dialog">
      <div v-if="selectedService" class="service-details">
        <h3 class="service-title">{{ selectedService.name }}</h3>
        <p class="service-price">💲 Цена: {{ selectedService.price }} BYN</p>
        <p class="service-date">Создано: {{ formatDate(selectedService.createdAt) }}</p>
        <p class="service-date">Изменено: {{ formatDate(selectedService.modifiedAt) }}</p>
      </div>
      <template #footer>
        <el-button type="primary" :disabled="!selectedService" @click="selectedService && addToCart(selectedService)">
          Добавить в корзину
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>


<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElLoading } from 'element-plus'
import serviceService from '@/services/serviceService'
import type ServiceEntity from '@/interfaces/serviceEntity'
import type { CartEntity } from '@/interfaces/CartEntity'
import orderService from '@/services/orderService'

const services = ref<ServiceEntity[]>([])
const cart = ref<CartEntity | null>(null)
const cartVisible = ref(false)
const serviceVisible = ref(false)
const selectedService = ref<ServiceEntity | null>(null)

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const totalItems = computed(() =>
  cart.value ? cart.value.items.reduce((sum, i) => sum + i.quantity, 0) : 0
)

const totalPrice = computed(() =>
  cart.value ? cart.value.items.reduce((sum, i) => sum + i.quantity * i.price, 0) : 0
)

onMounted(async () => {
  await fetchServices()
  await loadCart()
})

async function fetchServices() {
  const loading = ElLoading.service({ lock: true, text: 'Загрузка услуг...', background: 'rgba(0,0,0,0.7)' })
  try {
    const res = await serviceService.getPage(currentPage.value, pageSize.value)
    services.value = res.items
    total.value = res.totalCount
  } catch (err) {
    ElMessage.error('Ошибка загрузки услуг')
    console.error(err)
  } finally {
    loading.close()
  }
}

function handlePageChange(page: number) {
  currentPage.value = page
  fetchServices()
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString()
}

async function loadCart() {
  const userId = localStorage.getItem('userId')
  if (!userId) return
  try {
    const rawCart = await serviceService.getCart(userId)
    rawCart.items = rawCart.items.map(item => {
      const svc = services.value.find(s => s.serviceId === item.serviceId)
      return {
        ...item,
        service: svc || { name: 'Неизвестная услуга', price: item.price }
      }
    })
    cart.value = rawCart
  } catch (err) {
    console.error(err)
  }
}


async function addToCart(service: ServiceEntity) {
  const loading = ElLoading.service({ lock: true, text: 'Добавление в корзину...', background: 'rgba(0,0,0,0.7)' })
  const userId = localStorage.getItem('userId')
  if (!userId) {
    ElMessage.error('Вы не авторизованы')
    loading.close()
    return
  }
  try {
    await serviceService.addToCart(userId, service.serviceId, 1)
    await loadCart()
    ElMessage.success('Добавлено в корзину')
  } catch (err) {
    ElMessage.error('Ошибка добавления')
    console.error(err)
  } finally {
    loading.close()
  }
}

async function removeFromCart(serviceId: string) {
  const loading = ElLoading.service({ lock: true, text: 'Удаление из корзины...', background: 'rgba(0,0,0,0.7)' })
  const userId = localStorage.getItem('userId')
  if (!userId) {
    ElMessage.error('Вы не авторизованы')
    loading.close()
    return
  }
  try {
    await serviceService.removeFromCart(userId, serviceId)
    await loadCart()
    ElMessage.success('Удалено из корзины')
  } catch (err) {
    ElMessage.error('Ошибка удаления')
    console.error(err)
  } finally {
    loading.close()
  }
}

async function submitOrder() {
  const loading = ElLoading.service({ lock: true, text: 'Оформление заказа...', background: 'rgba(0,0,0,0.7)' })
  const userId = localStorage.getItem('userId')
  if (!userId || !cart.value) {
    ElMessage.error('Вы не авторизованы или корзина пуста')
    loading.close()
    return
  }

  try {
    const response = await orderService.createOrder({
      userId,
      services: cart.value.items.map(i => ({
        serviceId: i.serviceId,
        quantity: i.quantity,
        price: i.price
      }))
    })
    ElMessage.success(`Заказ оформлен! Номер заказа: ${response.orderId}`)
    cart.value = null
    cartVisible.value = false
  } catch (err) {
    ElMessage.error('Ошибка оформления заказа')
    console.error(err)
  } finally {
    loading.close()
  }
}

function openCart() {
  cartVisible.value = true
  loadCart()
}

function openService(service: ServiceEntity) {
  selectedService.value = service
  serviceVisible.value = true
}
</script>


<style scoped>
.services-page {
  max-width: 1200px;
  margin: 60px auto;
  padding: 20px;
  font-family: 'Orbitron', sans-serif;
  color: #fff;
}

.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-icon {
  background: #00ffff;
  color: #000;
  font-weight: bold;
  box-shadow: 0 0 12px #00ffff;
}
.cart-icon:hover {
  background: #00ccff;
  box-shadow: 0 0 20px #00ccff;
}

.neon-title {
  font-size: 36px;
  color: #00ffff;
  text-shadow: 0 0 14px #00ffff, 0 0 28px #00ccff;
}

.services-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 30px;
  justify-content: center;
}

.service-card {
  flex: 1 1 280px;
  max-width: 340px;
  background: linear-gradient(145deg, rgba(0, 255, 255, 0.08), rgba(255, 0, 204, 0.08));
  border-radius: 18px;
  padding: 20px;
  color: #fff;
  box-shadow: 0 0 22px rgba(0, 255, 255, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  cursor: pointer;
}
.service-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 0 32px rgba(0, 255, 255, 0.45);
}

/* Модалка корзины */
.neon-dialog {
  background: #000; /* черный фон */
  border-radius: 16px;
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.3);
  color: #fff;
  font-family: 'Orbitron', sans-serif;
  padding: 20px;
}

/* Элементы корзины */
.cart-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cart-item {
  display: grid;
  grid-template-columns: 1fr auto auto;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
}

.pagination-bar {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}


.cart-name {
  color: black;
  font-size: 16px;
}

.cart-total {
    color: black;
}

.cart-qty {
  color: black;
  font-weight: bold;
  font-size: 16px;
  margin-right: 10px;
}

.service-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #fff;
}

.service-title {
  font-size: 20px;
  font-weight: bold;
  color: #00ffff;
}

.service-price {
  font-size: 18px;
  color: #ff00cc;
}

.service-date {
  font-size: 14px;
  color: #aaa;
}


</style>
