import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import Tooltip from 'primevue/tooltip'
import { onCLS, onFCP, onLCP, onFID, onTTFB } from 'web-vitals'
import App from './App.vue'
import router from './router'
import { eventBus } from './utils/eventBus'

// PrimeVue CSS
import 'primevue/resources/themes/lara-light-blue/theme.css'
import 'primevue/resources/primevue.min.css'
import 'primeicons/primeicons.css'
import './assets/main.css'

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)
app.use(router)
app.use(PrimeVue)
app.use(ToastService)
app.use(ConfirmationService)
app.directive('tooltip', Tooltip)

// Disponibilizar Event Bus globalmente
app.provide('eventBus', eventBus)

app.mount('#app')

// Inicializar Web Vitals e disponibilizar globalmente
;(window as any).webVitals = { onCLS, onFCP, onLCP, onFID, onTTFB }

// Log opcional das métricas
onCLS((metric) => console.log('CLS:', metric.value))
onFCP((metric) => console.log('FCP:', metric.value))
onLCP((metric) => console.log('LCP:', metric.value))
onFID((metric) => console.log('FID:', metric.value))
onTTFB((metric) => console.log('TTFB:', metric.value))

// Log de inicialização
console.log('🚀 Shell Application started on port 3000')
console.log('📦 Micro-Frontends:', {
  accounts: 'http://localhost:3001',
  transactions: 'http://localhost:3002',
  reports: 'http://localhost:3003'
})
