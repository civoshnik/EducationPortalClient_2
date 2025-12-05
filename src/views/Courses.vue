<template>
  <div class="neon-home">
    <section class="hero-center fade-in">
      <h1 class="neon-title">Курсы</h1>
      <p class="neon-subtitle">Выбери уровень сложности и начни обучение</p>
      <p class="neon-description">
        Лёгкий — для старта, Средний — для прокачки, Тяжёлый — для тех, кто хочет выжать максимум.
      </p>
    </section>

    <section class="my-course-section fade-in" v-if="myCourse">
      <h2 class="section-title" align="center">📚 Мой курс</h2>
      <div class="my-course-card">
        <div class="course-header">
          <h3 class="course-title">{{ myCourse.course?.name }}</h3>
          <span class="course-category">{{ myCourse.course?.category }}</span>
        </div>
        <p class="course-duration">⏳ Длительность: {{ myCourse.course?.durationHours }} ч</p>
        <div class="progress-block">
          <el-progress
            :percentage="myCourse.progressPercent * 100"
            status="success"
            :stroke-width="14"
          />
          <span class="progress-text">
            {{ Math.round(myCourse.progressPercent * 100) }}%
          </span>
        </div>
      </div>
    </section>

    <section class="levels-section fade-in">
      <h2 class="section-title" align="center">Выбери уровень</h2>
      <div class="levels">
        <el-card
          v-for="lvl in levels"
          :key="lvl"
          class="level-card zoom-on-hover"
          @click="selectLevel(lvl)"
        >
          <h3>{{ lvl }}</h3>
        </el-card>
      </div>
    </section>

    <section class="courses-table-section fade-in">
      <h2 class="section-title" align="center">Доступные курсы</h2>

      <el-table
        v-if="courses.length"
        :data="courses"
        class="neon-table wide-table"
        border
      >
        <el-table-column prop="name" label="Название" width="300" />
        <el-table-column prop="category" label="Категория" width="250" />
        <el-table-column prop="durationHours" label="Длительность (ч)" width="200" />
        <el-table-column align="center" width="200">
          <template #default="scope">
            <el-button
              type="primary"
              class="start-btn"
              @click="enroll(scope.row.courseId)" 
            >
              Записаться
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <p v-else class="no-courses-text">
        Выберите уровень сложности, чтобы увидеть доступные курсы.
      </p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import courseService from '@/services/courseService'
import { ElLoading, ElMessage } from 'element-plus'
import type CourseEntity from '@/interfaces/course'
import type MyCourse from '@/interfaces/myCourse'

const levels = ['Начальный', 'Средний', 'Продвинутый']
const courses = ref<CourseEntity[]>([])
const myCourse = ref<MyCourse | null>(null)

async function selectLevel(level: string) {
  const loading = ElLoading.service({
    lock: true,
    text: 'Загрузка...',
    background: 'rgba(0, 0, 0, 0.7)',
  })
  try {
    const data = await courseService.getByLevel(level)
    
    if (Array.isArray(data)) {
      courses.value = data
      if (courses.value.length === 0) {
        ElMessage.info('Для этого уровня пока нет курсов')
      }
    } else {
      courses.value = []
      ElMessage.error('Ошибка формата данных')
    }
  } catch (error) {
    console.error('Ошибка загрузки курсов:', error)
    ElMessage.error('Не удалось загрузить курсы')
    courses.value = []
  }
  loading.close()
}

async function enroll(courseId: string) {
  const userId = localStorage.getItem('userId')
  
  if (!userId) {
    ElMessage.error('Сначала войдите в аккаунт!')
    return
  }

  if (myCourse.value && myCourse.value.course?.courseId === courseId) {
    ElMessage.warning('Вы уже записаны на этот курс!')
    return
  }

  if (myCourse.value) {
    ElMessage.warning('Вы уже записаны на другой курс!')
    return
  }

  try {
    const loading = ElLoading.service({
    lock: true,
    text: 'Загрузка...',
    background: 'rgba(0, 0, 0, 0.7)',
  })
    await courseService.enroll(userId, courseId)
    const updatedCourse = await courseService.getMyCourse(userId)
    myCourse.value = updatedCourse
    
    courses.value = courses.value.filter(c => c.courseId !== courseId)
    
    ElMessage.success('Вы успешно записались!')
    loading.close()
  } catch (err: any) {
    console.error('Ошибка при записи:', err)
    ElMessage.error(err.response?.data?.message || 'Ошибка записи на курс')
  }
}

onMounted(async () => {
    const loading = ElLoading.service({
    lock: true,
    text: 'Загрузка...',
    background: 'rgba(0, 0, 0, 0.7)',
  })
  const userId = localStorage.getItem('userId')
  if (userId) {
    try {
      const data = await courseService.getMyCourse(userId)
      myCourse.value = data
      console.log('Загруженный мой курс:', myCourse.value)
    } catch (error) {
      console.error('Ошибка загрузки моего курса:', error)
      myCourse.value = null
    }
    finally {
        loading.close()
    }
  }
})

</script>

<style scoped>
.neon-home {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: radial-gradient(circle at top left, #2a004f, #0c001f 70%);
  color: #fff;
  font-family: 'Orbitron', sans-serif;
  padding: 40px 16px 60px;
  box-sizing: border-box;
}

/* Hero */
.hero-center {
  text-align: center;
  margin: 20px auto 40px;
  max-width: 800px;
}
.neon-title {
  font-size: 40px;
  text-shadow: 0 0 12px #ff00cc, 0 0 24px #ff00cc;
}
.neon-subtitle {
  font-size: 22px;
  color: #ff99ff;
  text-shadow: 0 0 8px #ff99ff;
}
.neon-description {
  font-size: 15px;
  color: #ddd;
  margin-top: 10px;
  line-height: 1.6;
}

/* Блок уровней */
.levels-section {
  max-width: 900px;
  margin: 0 auto 40px;
}
.levels {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  justify-content: center;
  margin-top: 16px;
}
.level-card {
  flex: 1 1 180px;
  max-width: 260px;
  text-align: center;
  cursor: pointer;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 0 18px rgba(255, 0, 204, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.15);
  color: #fff;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}
.level-card h3 {
  font-size: 18px;
  margin: 10px 0;
  color: #ff99ff;
  text-shadow: 0 0 8px #ff00cc;
}
.level-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 0 26px rgba(255, 0, 204, 0.45);
  border-color: rgba(255, 0, 204, 0.4);
}

/* Таблица курсов */
.courses-table-section {
  max-width: 1100px;
  margin: 0 auto 40px;
}
.neon-table {
  background: rgba(12, 0, 31, 0.9);
  box-shadow: 0 0 20px rgba(255, 0, 204, 0.25);
  border-radius: 12px;
  overflow: hidden;
}
.neon-table :deep(.el-table__header-wrapper th) {
  background: rgba(40, 0, 80, 0.9);
  color: #ffccff;
  font-weight: 600;
}
.neon-table :deep(.el-table__row) {
  background: transparent;
  color: #fff;
}
.neon-table :deep(.el-table__row:hover > td) {
  background-color: rgba(255, 0, 204, 0.08) !important;
}
.neon-table :deep(.el-table__cell) {
  border-color: rgba(255, 255, 255, 0.08);
}
.neon-table.wide-table {
  width: 100%;
  margin: 0 auto;
}

.no-courses-text {
  text-align: center;
  margin-top: 16px;
  color: #ccc;
  font-size: 14px;
}

/* Кнопка */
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

/* Мой курс */
.my-course-section {
  max-width: 700px;
  margin: 0 auto;
}
.my-course-card {
  padding: 20px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.18);
}
.my-course-card h3 {
  margin-bottom: 16px;
}

/* Заголовки секций */
.section-title {
  font-size: 24px;
  margin-bottom: 8px;
  color: #ff99ff;
  text-shadow: 0 0 8px #ff00cc;
}

.my-course-section {
  max-width: 700px;
  margin: 40px auto;
}

.my-course-section {
  max-width: 600px;
  margin: 50px auto;
  text-align: center;
}

.my-course-card {
  padding: 30px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.08);
  box-shadow: 0 0 30px rgba(0, 255, 255, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.course-title {
  font-size: 24px;
  font-weight: bold;
  color: #00ffff;
  text-shadow: 0 0 10px #00ffff;
}

.course-category {
  font-size: 16px;
  color: #ff99ff;
  text-shadow: 0 0 6px #ff00cc;
}

.course-duration {
  font-size: 15px;
  color: #ddd;
}

.progress-block {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: center;
}

.progress-text {
  font-size: 16px;
  font-weight: bold;
  color: #fff;
}


/* Доп. эффект увеличения при ховере */
.zoom-on-hover {
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
}
.zoom-on-hover:hover {
  transform: translateY(-6px);
}
</style>