import '@/styles/index.css'
import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'

// Instalada: pide que el sistema no borre los datos si falta espacio.
if (matchMedia('(display-mode: standalone)').matches) {
  navigator.storage?.persist?.().catch(() => {})
}

// Solo en desarrollo: variantes del tema claro (pestaña Tema)
if (import.meta.env.DEV) {
  void import('@/dev/lightVariants.css')
  void import('@/dev/lightVariant').then((m) => m.initLightVariant())
}

createApp(App).use(router).mount('#app')
