import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import type { Plugin } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'


const app = createApp(App)

app.use(router)
app.use(ElementPlus as unknown as Plugin)
app.mount('#app')
