import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import Profile from '@/views/Profile.vue'
import Services from '@/views/Services.vue'
import Orders from '@/views/Orders.vue'
import Courses from '../views/Courses.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/login', name: 'login', component: Login },
    { path: '/register', name: 'register', component: Register },
    { path: '/profile', name: 'profile', component: Profile },
    { path: '/services', name: 'services', component: Services },
    { path: '/my-orders', name: 'my-orders', component: Orders },
    { path: '/user-courses', name: 'user-courses', component: Courses },
  ],
})

export default router
