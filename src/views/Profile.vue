<template>
  <div class="profile-neon">
    <h2 class="neon-title">Личный кабинет</h2>

    <nav class="profile-nav">
      <button
        v-for="tab in tabs"
        :key="tab.name"
        :class="['nav-btn', { active: activeTab === tab.name }]"
        @click="activeTab = tab.name"
      >
        {{ tab.label }}
      </button>
    </nav>

    <section class="tab-content">
      <div v-if="activeTab === 'profile'" class="tab-card" @click="openModal(user)">
        <h3>👤 Данные пользователя</h3>
        <p><strong>Имя:</strong> {{ user?.firstName }}</p>
        <p><strong>Логин:</strong> {{ user?.login }}</p>
        <p><strong>Email:</strong> {{ user?.email }}</p>
      </div>

      <div v-if="activeTab === 'services'" class="cards-grid">
        <div v-for="service in services" :key="service.serviceId" class="tab-card" @click="openModal(service)">
          <h3>🛠 {{ service.name }}</h3>
          <p>{{ service.description }}</p>
        </div>
      </div>

      <div v-if="activeTab === 'courses'" class="cards-grid">
        <div v-if="myCourse" class="tab-card" @click="openModal(myCourse)">
          <h3>🎓 {{ myCourse.course.name }}</h3>
          <p>Прогресс: {{ Math.round(myCourse.progressPercent * 100) }}%</p>
        </div>
      </div>

      <div v-if="activeTab === 'orders'" class="cards-grid">
        <div v-for="order in orders" :key="order.orderId" class="tab-card" @click="openModal(order)">
          <h3>📦 Заказ №{{ order.orderId }}</h3>
          <p>Сумма: {{ order.totalPrice }} BYN</p>
          <p><strong>Статус:</strong> {{ order.status }}</p>
          <p><small>{{ new Date(order.createdAt).toLocaleString() }}</small></p>
        </div>
      </div>
    </section>

    <el-dialog v-model="isModalOpen" width="600px" :title="getModalTitle()">
  <div class="modal-content">
    <template v-if="selectedItem?.firstName">
      <p><strong>Имя:</strong> {{ selectedItem.firstName }}</p>
      <p><strong>Логин:</strong> {{ selectedItem.login }}</p>
      <p><strong>Email:</strong> {{ selectedItem.email }}</p>
    </template>

    <template v-else-if="selectedItem?.serviceId">
      <p><strong>Название:</strong> {{ selectedItem.name }}</p>
      <p><strong>Цена:</strong> {{ selectedItem.price }} BYN</p>
      <p><strong>Описание:</strong> {{ selectedItem.description }}</p>
    </template>

    <template v-else-if="selectedItem?.course">
      <p><strong>Курс:</strong> {{ selectedItem.course.name }}</p>
      <p><strong>Категория:</strong> {{ selectedItem.course.category }}</p>
      <p><strong>Длительность:</strong> {{ selectedItem.course.durationHours }} ч</p>
      <p><strong>Прогресс:</strong> {{ Math.round(selectedItem.progressPercent * 100) }}%</p>
    </template>

    <template v-else-if="selectedItem?.orderId">
      <p><strong>Заказ №:</strong> {{ selectedItem.orderId }}</p>
      <p><strong>Сумма:</strong> {{ selectedItem.totalPrice }} BYN</p>
      <p><strong>Статус:</strong> {{ selectedItem.status }}</p>
      <p><strong>Дата:</strong> {{ new Date(selectedItem.createdAt).toLocaleString() }}</p>
    </template>
  </div>
</el-dialog>
<div class="back-container">
  <router-link to="/" class="nav-link">Назад на главную</router-link>
</div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElLoading, ElMessage } from 'element-plus'
import authService from '@/services/authService'
import courseService from '@/services/courseService'
import orderService from '@/services/orderService'
import serviceService from '@/services/serviceService'

const tabs = [
  { name: 'profile', label: 'Профиль' },
  { name: 'services', label: 'Купленные услуги' },
  { name: 'courses', label: 'Курсы' },
  { name: 'orders', label: 'Заказы' }
]

const activeTab = ref('profile')
const user = ref<any>(null)
const services = ref<any[]>([])
const myCourse = ref<any>(null)
const orders = ref<any[]>([])

const isModalOpen = ref(false)
const selectedItem = ref<any>(null)

function openModal(item: any) {
  selectedItem.value = item
  isModalOpen.value = true
}

function getModalTitle() {
  if (!selectedItem.value) return 'Детали'
  if (selectedItem.value.course) return 'Курс'
  if (selectedItem.value.serviceId) return 'Услуга'
  if (selectedItem.value.orderId) return 'Заказ'
  if (selectedItem.value.firstName) return 'Профиль'
  return 'Детали'
}

onMounted(async () => {
  const userId = localStorage.getItem('userId')
  if (!userId) {
    ElMessage.error('Не найден userId, войдите заново')
    return
  }

  const loading = ElLoading.service({ lock: true, text: 'Загрузка...', background: 'rgba(0,0,0,0.7)' })
  try {
    user.value = await authService.getUser(userId)
    services.value = (await serviceService.getPage(1, 10)).items
    myCourse.value = await courseService.getMyCourse(userId)
    orders.value = await orderService.getUserOrders(userId)
  } catch (err) {
    console.error(err)
    ElMessage.error('Ошибка загрузки данных')
  } finally {
    loading.close()
  }
})
</script>


<style scoped>
.profile-neon {
  max-width: 1200px;
  margin: 60px auto;
  padding: 40px;
  background: radial-gradient(circle at top left, #1a0033, #000010 80%);
  border-radius: 24px;
  box-shadow: 0 0 40px rgba(0, 255, 255, 0.3);
  font-family: 'Orbitron', sans-serif;
  color: #fff;
}

.neon-title {
  text-align: center;
  font-size: 36px;
  margin-bottom: 30px;
  color: #00ffff;
  text-shadow: 0 0 14px #00ffff, 0 0 28px #00ccff;
}

/* Горизонтальная навигация */
.profile-nav {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 30px;
}
.nav-btn {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 10px 20px;
  color: #ccc;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}
.nav-btn:hover {
  color: #00ffff;
  text-shadow: 0 0 8px #00ffff;
}
.nav-btn.active {
  color: #00ffff;
  background: rgba(0, 255, 255, 0.1);
  box-shadow: 0 0 12px #00ffff;
  border-color: #00ffff;
}

.back-container {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

.nav-link {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 8px;
  padding: 10px 20px; 
  color: #ccc;
  margin: 0 auto;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.nav-link:hover {
  color: #00ffff;
  text-shadow: 0 0 8px #00ffff;
}
.nav-link.active {
  color: #00ffff;
  background: rgba(0, 255, 255, 0.1);
  box-shadow: 0 0 12px #00ffff;
  border-color: #00ffff;
}

/* Контент */
.tab-content {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: center;
}

/* Карточки */
.tab-card {
  flex: 1 1 300px;
  max-width: 360px;
  background: linear-gradient(145deg, rgba(0, 255, 255, 0.08), rgba(255, 0, 204, 0.08));
  border-radius: 18px;
  padding: 20px;
  color: #fff;
  box-shadow: 0 0 22px rgba(0, 255, 255, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.tab-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 0 32px rgba(0, 255, 255, 0.45);
  border-color: rgba(0, 255, 255, 0.3);
}

.cards-grid {
  cursor: pointer;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: center;
}

.modal-content {
  padding: 20px;
  font-size: 15px;
  color: black;
  line-height: 1.6;
}

.modal-content p {
  margin: 8px 0;
}

.el-dialog {
  background: rgba(20, 0, 40, 0.95);
  border-radius: 16px;
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.4);
}

</style>
