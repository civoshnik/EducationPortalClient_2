import { ref } from 'vue'

const isAuth = ref(!!localStorage.getItem('token'))

function login(token: string, userId: string) {
  localStorage.setItem('token', token)
  localStorage.setItem('userId', userId)
  isAuth.value = true
}

function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('userId')
  isAuth.value = false
}

export function useAuth() {
  return { isAuth, login, logout }
}
