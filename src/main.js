// main.js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import App from './App.vue'

// Phông chữ đồng bộ với poster lineup (tự host, có bộ tiếng Việt)
import '@fontsource/cormorant-garamond/vietnamese-500.css'
import '@fontsource/cormorant-garamond/vietnamese-600.css'
import '@fontsource/cormorant-garamond/vietnamese-700.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/cormorant-garamond/latin-600.css'
import '@fontsource/cormorant-garamond/latin-700.css'
import '@fontsource/noto-serif/vietnamese-400.css'
import '@fontsource/noto-serif/vietnamese-600.css'
import '@fontsource/noto-serif/vietnamese-700.css'
import '@fontsource/noto-serif/latin-400.css'
import '@fontsource/noto-serif/latin-600.css'
import '@fontsource/noto-serif/latin-700.css'

import './assets/main.css'
import './styles/theme.css'

// Web vừa cập nhật nên file trang cũ không còn: tải lại một lần để lấy bản mới
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('ttm_reload_at') || 0)
  if (Date.now() - last < 30000) return
  sessionStorage.setItem('ttm_reload_at', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.mount('#app')
