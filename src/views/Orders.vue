<template>
  <div class="orders-page fade-in">
    <div class="header-bar">
      <h2 class="neon-title">📦 Ваши заказы</h2>
    </div>

    <el-table
      :data="orders"
      @row-click="openOrderDetails"
      border
      stripe
      class="neon-table"
      @row-contextmenu="openOrderDetails"
    >
      <el-table-column prop="orderId" label="ID заказа" width="280" />
      <el-table-column prop="totalPrice" label="Сумма (BYN)" width="160">
        <template #default="scope">
          {{ Number(scope.row.totalPrice).toFixed(2) }}
        </template>
      </el-table-column>

      <el-table-column prop="status" label="Статус" width="160">
        <template #default="scope">
          <span :class="'status-' + formatStatusClass(scope.row.status)">
            {{ formatStatus(scope.row.status) }}
          </span>
        </template>
      </el-table-column>

      <el-table-column prop="createdAt" label="Создан" width="200">
        <template #default="scope">
          {{ formatDate(scope.row.createdAt) }}
        </template>
      </el-table-column>

      <el-table-column prop="modifiedAt" label="Изменён" width="200">
        <template #default="scope">
          {{ scope.row.modifiedAt ? formatDate(scope.row.modifiedAt) : '-' }}
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="orderVisible"
      title="ℹ️ Подробности заказа"
      width="520px"
      class="neon-dialog"
      destroy-on-close
    >
      <div v-if="selectedOrder" class="order-details">
        <h3 class="order-title">Заказ № {{ selectedOrder.orderId }}</h3>
        <p class="order-price">💲 Сумма: {{ Number(selectedOrder.totalPrice).toFixed(2) }} BYN</p>
        <p class="order-status">
          📌 Статус:
          <span :class="'status-' + formatStatusClass(selectedOrder.status)">
            {{ formatStatus(selectedOrder.status) }}
          </span>
        </p>
        <p class="order-date">Создано: {{ formatDate(selectedOrder.createdAt) }}</p>
        <p class="order-date">
          Изменено: {{ selectedOrder.modifiedAt ? formatDate(selectedOrder.modifiedAt) : '-' }}
        </p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElLoading } from 'element-plus'
import orderService from '@/services/orderService'

type StatusLike = number | string
type OrderView = {
  orderId: string
  totalPrice: number
  status: StatusLike
  createdAt: string | Date
  modifiedAt?: string | Date | null
}

const orders = ref<OrderView[]>([])
const orderVisible = ref(false)
const selectedOrder = ref<OrderView | null>(null)

onMounted(async () => {
  await fetchOrders()
})

async function fetchOrders() {
  const loading = ElLoading.service({ lock: true, text: 'Загрузка заказов...', background: 'rgba(0,0,0,0.7)' })
  try {
    const userId = localStorage.getItem('userId')
    if (!userId) return

    const raw = await orderService.getUserOrders(userId)
    orders.value = (raw || []).map(o => ({
      orderId: o.orderId,
      totalPrice: Number(o.totalPrice),
      status: isNaN(Number(o.status)) ? o.status : Number(o.status),
      createdAt: o.createdAt,
      modifiedAt: o.modifiedAt ?? null
    }))
  } catch (err) {
    ElMessage.error('Ошибка загрузки заказов')
    console.error(err)
  } finally {
    loading.close()
  }
}

function formatStatus(status: StatusLike) {
  const n = Number(status)
  if (!isNaN(n)) {
    switch (n) {
      case 0: return 'Черновик'
      case 1: return 'Подтверждён'
      case 2: return 'Оплачен'
      case 3: return 'Отменён'
      default: return 'Неизвестно'
    }
  }
  // Если всё-таки строка (например, "Confirmed")
  const s = String(status).toLowerCase()
  if (s.includes('draft')) return 'Черновик'
  if (s.includes('confirm')) return 'Подтверждён'
  if (s.includes('paid')) return 'Оплачен'
  if (s.includes('cancel')) return 'Отменён'
  return 'Неизвестно'
}

function formatStatusClass(status: StatusLike) {
  const n = Number(status)
  if (!isNaN(n)) {
    switch (n) {
      case 0: return 'draft'
      case 1: return 'confirmed'
      case 2: return 'paid'
      case 3: return 'cancelled'
      default: return 'unknown'
    }
  }
  const s = String(status).toLowerCase()
  if (s.includes('draft')) return 'draft'
  if (s.includes('confirm')) return 'confirmed'
  if (s.includes('paid')) return 'paid'
  if (s.includes('cancel')) return 'cancelled'
  return 'unknown'
}

function formatDate(input: string | Date | null | undefined) {
  if (!input) return '-'
  const d = typeof input === 'string' ? new Date(input) : input
  return isNaN(d.getTime()) ? '-' : d.toLocaleString()
}

function openOrderDetails(row: OrderView) {
  selectedOrder.value = { ...row }
  orderVisible.value = true
}
</script>

<style scoped>
.orders-page {
  margin: 60px auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
  font-family: 'Orbitron', sans-serif;
}

.header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.neon-title {
  font-size: 36px;
  color: #00ffff;
  text-shadow: 0 0 14px #00ffff, 0 0 28px #00ccff;
}

.neon-table {
  width: 100% !important;
  cursor: pointer;
  background: transparent;
  border-radius: 12px;
  box-shadow: 0 0 22px rgba(0, 255, 255, 0.30);
  --el-table-border-color: rgba(255, 255, 255, 0.20);
  overflow: hidden;
}

.neon-table :deep(.el-table),
.neon-table :deep(.el-table__inner-wrapper),
.neon-table :deep(.el-table__header-wrapper),
.neon-table :deep(.el-table__body-wrapper),
.neon-table :deep(.el-table__footer-wrapper) {
  background: transparent !important;
}


.neon-table :deep(table) {
  width: 100% !important;
  table-layout: fixed; 
}

.neon-table :deep(col) {
  width: auto !important;
}

.neon-table :deep(.el-table__header th) {
  background: rgba(0, 255, 255, 0.05);
  backdrop-filter: blur(6px);
  color: #ff00f2;
  text-shadow: 0 0 6px #df6dee;
  font-weight: bold;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.neon-table :deep(.el-table__body tr),
.neon-table :deep(.el-table--striped .el-table__body tr.el-table__row--striped) {
  background: rgba(0, 0, 0, 0.40) !important;   /* единый полупрозрачный */
}

.neon-table :deep(.el-table__body tr:hover) {
  background: rgba(0, 255, 255, 0.15) !important;
  box-shadow: 0 0 12px rgba(0, 255, 255, 0.30);
}

.neon-table :deep(.el-table__body td) {
  color: #ffffff;
  font-size: 14px;
  backdrop-filter: blur(2px);
  background: transparent !important;
}

.status-confirmed  { color: #00ffff; text-shadow: 0 0 8px #00ffff; }
.status-paid       { color: #00ff00; text-shadow: 0 0 8px #00ff00; }
.status-cancelled  { color: #ff0033; text-shadow: 0 0 8px #ff0033; }
.status-unknown    { color: #ffcc00; text-shadow: 0 0 8px #ffcc00; }


.neon-dialog {
  background: #000;                     /* чисто чёрный фон */
  border-radius: 16px;
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.25); /* лёгкое свечение */
  color: #fff;
  font-family: 'Orbitron', sans-serif;
  padding: 20px;
}


.order-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-title  { font-size: 20px; font-weight: bold; color: #00ffff; }
.order-price  { font-size: 18px; color: #ff00cc;  }
.order-status { font-size: 16px; color: #00ff00; }
.order-date   { font-size: 14px; color: #aaaaaa; }
</style>