<template>
  <div class="neon-home">
    <!-- Центрированный приветственный блок -->
    <section class="hero-center fade-in">
    <h1 class="neon-title">Привет{{ userName ? ', ' + userName + '!' : '!' }}</h1>
      <p class="neon-subtitle">Добро пожаловать в CIVOSHNIK</p>
      <p class="neon-description">
        Обучение монтажу — от нуля до сияющего неона. Выбирай курс, прокачивай стиль, сияй в кадре.
      </p>
      <el-button type="primary" class="start-btn bounce" @click="ToCourses">
        🚀 Выбрать курс
      </el-button>
    </section>

    <!-- Видео -->
    <section class="video-section fade-in">
      <h2 class="video-title">Пример работы ученика</h2>
      <div class="video-wrapper">
        <video src="@/assets/video/0220 (2)(7).mp4" controls autoplay muted ref="videoEl" loop></video>
        <div class="video-overlay"></div>
      </div>
    </section>

    <!-- О нас -->
    <section class="about fade-in">
      <h2 class="section-title">О нас</h2>
      <div class="about-content">
        <p class="about-text">
          CIVOSHNIK — это портал для обучения видеомонтажу и анимации. Мы объединяем практику и стиль, 
          чтобы каждый ученик мог создавать яркие проекты. Курсы, заказы и услуги — всё в одном месте.
        </p>
      </div>
    </section>

    <!-- Инфо-блоки -->
    <section class="info-blocks">
      <div class="info-card fade-in">
        <h3>Услуги</h3>
        <p>Мы предлагаем профессиональные услуги по монтажу, цветокоррекции и анимации.</p>
        <el-button type="success" @click="$router.push('/services')">Подробнее</el-button>
      </div>
      <div class="info-card fade-in">
        <h3>Заказы</h3>
        <p>Заказывайте монтаж и анимацию для ваших проектов — быстро и качественно.</p>
        <el-button type="success" @click="$router.push('/orders')">Подробнее</el-button>
      </div>
      <div class="info-card fade-in">
        <h3>Курсы</h3>
        <p>Учитесь у лучших — от основ Premiere Pro до продвинутого After Effects.</p>
        <el-button type="success" @click="$router.push('/courses')">Подробнее</el-button>
      </div>
    </section>

    <!-- Курсы -->
    <section class="courses fade-in">
      <h2 align="center">🔥 Популярные курсы</h2>
      <div class="course-grid">
        <el-card v-for="course in courses" :key="course.id" class="course-card zoom-on-hover">
          <h3>{{ course.title }}</h3>
          <p>{{ course.description }}</p>
          <el-button type="success" @click="$router.push('/courses/' + course.id)">Подробнее</el-button>
        </el-card>
      </div>
    </section>

    <!-- Футер -->
    <footer class="footer">
      <div class="footer-content">
        <p>© 2025 CIVOSHNIK. Все права защищены.</p>
        <p>Контакты: support@civoshnik.com | +375 (29) 123‑45‑67</p>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import authService from '../services/authService'
import { useRouter } from 'vue-router'
import { ElMessage, ElLoading } from 'element-plus'

const videoEl = ref<HTMLVideoElement | null>(null)
const userName = ref("")
const levelModalVisible = ref(false)
const router = useRouter()

const courses = ref([
  { id: 1, title: 'Основы Premiere Pro', description: 'Монтаж для начинающих' },
  { id: 2, title: 'After Effects Motion', description: 'Анимация и эффекты' },
  { id: 3, title: 'Цветокоррекция DaVinci', description: 'Прокачай цвет и стиль' }
])



onMounted(async () => {
  const loading = ElLoading.service({
      lock: true,
      text: 'Загрузка...',
      background: 'rgba(0, 0, 0, 0.7)',
    })
  const userId = localStorage.getItem('userId')

  if (userId) {
    try {
      const user = await authService.getUser(userId)
      if (user) {
        userName.value = user.firstName
      } else {
        localStorage.removeItem('userId')
        localStorage.removeItem('token')
      }
    } catch {
      localStorage.removeItem('userId')
      localStorage.removeItem('token')
    }
  }

  if (videoEl.value) videoEl.value.volume = 0.1
  loading.close()

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }
      })
    },
    { threshold: 0.15 }
  )
  document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el))
  loading.close()
})

  function ToCourses() {
    router.push("/user-courses")
  }

</script>

<style scoped>
.neon-home {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: radial-gradient(circle at top left, #2a004f, #0c001f 70%);
  color: #fff;
  font-family: 'Orbitron', sans-serif;
}

/* Хедер */
.header {
  background: rgba(20, 20, 20, 0.8);
  padding: 16px 24px;
  border-bottom: 1px solid #444;
  width: 100%;
  box-sizing: border-box;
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
}
.nav {
  display: flex;
  gap: 16px;
}
.nav a {
  color: #eee;
  text-decoration: none;
}
.nav a:hover {
  color: #ff33cc;
}

/* Hero */
.hero-center {
  text-align: center;
  margin: 60px auto;
  max-width: 800px;
}
.neon-title {
  font-size: 48px;
  text-shadow: 0 0 12px #ff00cc, 0 0 24px #ff00cc;
}
.neon-subtitle {
  font-size: 24px;
  color: #ff99ff;
  text-shadow: 0 0 8px #ff99ff;
}
.neon-description {
  font-size: 16px;
  color: #ddd;
  margin-bottom: 30px;
  line-height: 1.6;
}
.start-btn {
  background: #ff00cc;
  border: none;
  color: #fff;
  font-weight: bold;
  box-shadow: 0 0 12px #ff00cc;
}
.start-btn:hover {
  background: #ff33cc;
  box-shadow: 0 0 20px #ff33cc;
}

/* Видео */
.video-section {
  text-align: center;
  margin: 40px 0;
}
.video-wrapper {
  position: relative;
  display: inline-block;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 0 25px #ff00cc;
}
video {
  width: 480px;
  max-width: 90vw;
  border-radius: 20px;
}
.video-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 20px;
  background-image: repeating-linear-gradient(
    45deg,
    rgba(255, 0, 204, 0.2) 0px,
    rgba(255, 0, 204, 0.2) 2px,
    transparent 2px,
    transparent 8px
  );
  pointer-events: none;
}

/* О нас */
.about {
  margin: 60px auto;
  max-width: 1000px;
  text-align: center;
}
.about-content {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
  justify-content: center;
}
.about-img {
  width: 300px;
  border-radius: 20px;
  box-shadow: 0 0 20px #00ffff;
}
.about-text {
  max-width: 600px;
  font-size: 16px;
  line-height: 1.6;
  color: #ddd;
}

/* Инфо-блоки */
.info-blocks {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  margin: 60px auto;
  max-width: 1100px;
}
.info-card {
  flex: 1 1 280px;
  max-width: 320px;
  padding: 20px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 0 20px rgba(255, 0, 204, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #fff;
  text-align: center;
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
}
.info-card h3 {
  font-size: 20px;
  margin-bottom: 10px;
  color: #ff99ff;
  text-shadow: 0 0 8px #ff00cc;
}
.info-card p {
  font-size: 14px;
  line-height: 1.6;
  color: #ddd;
  margin-bottom: 16px;
}
.info-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 0 28px rgba(255, 0, 204, 0.45);
  border-color: rgba(255, 0, 204, 0.4);
}

/* Курсы */
.courses {
  margin: 60px auto 80px;
  max-width: 1100px;
}
.course-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
}
.course-card {
  flex: 1 1 280px;
  max-width: 340px;
  min-width: 240px;
  padding: 16px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  box-shadow: 0 0 18px rgba(255, 0, 204, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.12);
}
.course-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 0 26px rgba(255, 0, 204, 0.4);
}

/* Футер */
.footer {
  background: rgba(20, 20, 20, 0.85);
  padding: 24px;
  text-align: center;
  font-size: 14px;
  color: #eee;
  width: 100%;
  border-top: 1px solid #444;
}

/* Заголовки секций */
.section-title {
  font-size: 26px;
  margin-bottom: 20px;
  color: #ff99ff;
  text-shadow: 0 0 8px #ff00cc;
}

/* Анимации появления и скролла */
.fade-in {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 600ms ease, transform 600ms ease;
}
.fade-in.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Bounce для кнопки */
</style>
