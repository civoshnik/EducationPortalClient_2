<template>
  <header class="header">
    <div class="header-content">
      <router-link to="/" class="site-title">CIVOSHNIK</router-link>

      <nav class="nav">
        <!-- защищённые ссылки -->
        <a @click.prevent="goProtected('/services')">Услуги</a>
        <a @click.prevent="goProtected('/my-orders')">Заказы</a>
        <a @click.prevent="goProtected('/user-courses')">Курсы</a>
        <a @click.prevent="goProtected('/profile')">Личный кабинет</a>

        <!-- блок авторизации -->
        <template v-if="!isAuth">
          <router-link to="/login">Вход</router-link>
          <router-link to="/register">Регистрация</router-link>
        </template>
        <template v-else>
          <a class="nav-link logout" @click.prevent="handleLogout">Выйти</a>
        </template>
      </nav>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const isAuth = ref(false)

const updateAuth = () => {
  isAuth.value = !!localStorage.getItem('token')
}

onMounted(async () => {
  await updateAuth
})

function goProtected(path: string) {
  updateAuth()
  if (!isAuth.value) {
    ElMessage.error('Сначала войдите в аккаунт!')
    router.push('/login')
    return
  }
  router.push(path)
}

function handleLogout() {
  updateAuth()
  if (!isAuth.value) return
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  updateAuth()
  router.push('/login')
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&display=swap');

.header {
  background: rgba(20, 20, 20, 0.8);
  padding: 16px 24px;
  border-bottom: 1px solid #444;
  width: 100%;
  box-sizing: border-box;
  font-family: 'Orbitron', sans-serif;
}
.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.site-title {
  font-size: 22px;
  font-weight: 700;
  color: #ff99ff;
  text-shadow: 0 0 8px #ff00cc;
  text-decoration: none;
}
.nav {
  display: flex;
  gap: 16px;
  cursor: pointer;
}
.nav a {
  color: #eee;
  text-decoration: none;
  font-family: 'Orbitron', sans-serif;
}
.nav a:hover {
  color: #ff33cc;
}
.nav-link.logout {
  cursor: pointer;
}
</style>
