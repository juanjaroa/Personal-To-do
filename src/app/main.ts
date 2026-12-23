import '@/styles/index.css'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'

// Instalada: pide que el sistema no borre los datos si falta espacio.
if (matchMedia('(display-mode: standalone)').matches) {
  navigator.storage?.persist?.().catch(() => {})
}

// Solo en desarrollo: variantes del tema oscuro (pestaña Tema)
if (import.meta.env.DEV) {
  void import('@/dev/darkVariants.css')
  void import('@/dev/darkVariant').then((m) => m.initDarkVariant())
}

createApp(App).use(router).mount('#app')
