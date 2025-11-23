<template>
  <div class="auth-neon">
    <el-card class="auth-card fade-in">
      <h2 class="neon-title">Регистрация в CIVOSHNIK</h2>

      <el-form
        ref="registerFormRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="register-form"
      >
        <el-form-item label="Логин" prop="login">
          <el-input v-model="form.login" placeholder="Введите логин" clearable size="large" />
        </el-form-item>

        <el-form-item label="Имя" prop="firstName">
          <el-input v-model="form.firstName" placeholder="Введите имя" clearable size="large" />
        </el-form-item>

        <el-form-item label="Фамилия" prop="lastName">
          <el-input v-model="form.lastName" placeholder="Введите фамилию" clearable size="large" />
        </el-form-item>

        <el-form-item label="Телефон" prop="phone">
          <el-input v-model="form.phone" placeholder="Введите телефон" clearable size="large" />
        </el-form-item>

        <el-form-item label="Email" prop="email">
          <el-input v-model="form.email" placeholder="Введите email" clearable size="large" />
        </el-form-item>

        <el-form-item label="Пароль" prop="password">
          <el-input v-model="form.password" type="password" placeholder="Введите пароль" show-password size="large" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" class="neon-btn" size="large" @click="handleRegister">Зарегистрироваться</el-button>
        </el-form-item>

        <div class="divider"><span>или</span></div>

        <el-form-item>
          <el-button class="neon-outline" size="large" @click="$router.push('/login')">Войти</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, ElLoading } from 'element-plus'
import authService from '@/services/authService'
import router from '@/router'

const registerFormRef = ref()
const form = reactive({
  login: '',
  password: '',
  email: '',
  firstName: '',
  lastName: '',
  phone: '',
})

const rules = {
  login: [{ required: true, message: 'Введите логин', trigger: 'blur' }],
  firstName: [{ required: true, message: 'Введите имя', trigger: 'blur' }],
  lastName: [{ required: true, message: 'Введите фамилию', trigger: 'blur' }],
  phone: [{ required: true, message: 'Введите телефон', trigger: 'blur' }],
  email: [
    { required: true, message: 'Введите email', trigger: 'blur' },
    { type: 'email', message: 'Некорректный email', trigger: 'blur' }
  ],
  password: [{ required: true, message: 'Введите пароль', trigger: 'blur' }]
}

const handleRegister = () => {
  registerFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      const loading = ElLoading.service({
      lock: true,
      text: 'Загрузка...',
      background: 'rgba(0, 0, 0, 0.7)',
    })
      await authService.registerUser(form)
      ElMessage.success('Регистрация успешна!')
      router.push('/login')
      loading.close()
    } else {
      ElMessage.error('Заполните все обязательные поля')
    }
  })
}
</script>


<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&display=swap');

.auth-neon {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at top left, #2a004f, #0c001f 70%);
  font-family: 'Orbitron', sans-serif;
  position: relative;
  overflow: hidden;
}

/* Glow фон */
.auth-neon::before {
  content: '';
  position: absolute;
  top: -100px;
  left: -100px;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, #ff00cc55 0%, transparent 70%);
  filter: blur(80px);
  animation: pulse 6s infinite ease-in-out;
}
.auth-neon::after {
  content: '';
  position: absolute;
  bottom: -100px;
  right: -100px;
  width: 400px;
  height: 400px;
  background: radial-gradient(circle, #00ffff55 0%, transparent 70%);
  filter: blur(80px);
  animation: pulse 8s infinite ease-in-out;
}

.auth-card {
  width: 100%;
  max-width: 480px;
  padding: 40px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(14px);
  box-shadow: 0 0 30px rgba(255, 0, 204, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.2);
  z-index: 1;
}

.neon-title {
  text-align: center;
  margin-bottom: 30px;
  font-weight: 700;
  font-size: 28px;
  color: #ff99ff;
  text-shadow: 0 0 12px #ff00cc;
}

.neon-btn {
  width: 100%;
  background: #ff00cc;
  border: none;
  color: #fff;
  font-weight: bold;
  box-shadow: 0 0 12px #ff00cc;
  transition: all 0.3s ease;
}
.neon-btn:hover {
  background: #ff33cc;
  box-shadow: 0 0 20px #ff33cc;
}

.neon-outline {
  width: 100%;
  margin-top: 15px;
  border: 2px solid #ff99ff;
  background: transparent;
  color: #ff99ff;
  transition: all 0.3s ease;
}
.neon-outline:hover {
  border-color: #00ffff;
  color: #00ffff;
  box-shadow: 0 0 12px #00ffff;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  margin: 20px 0;
  color: #aaa;
  font-weight: 500;
}
.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #555;
}
.divider:not(:empty)::before {
  margin-right: 0.75em;
}
.divider:not(:empty)::after {
  margin-left: 0.75em;
}

/* Анимации */
@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.2); opacity: 1; }
}
.fade-in {
  animation: fadeInUp 1s ease forwards;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(40px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
