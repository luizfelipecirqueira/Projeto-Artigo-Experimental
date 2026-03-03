import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'
import { onCLS, onFCP, onLCP, onFID, onTTFB } from 'web-vitals'

import App from './App.vue'
import router from './router'

import 'primevue/resources/themes/lara-light-blue/theme.css'
import 'primevue/resources/primevue.min.css'
import 'primeicons/primeicons.css'
import './assets/main.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(PrimeVue)
app.use(ToastService)
app.use(ConfirmationService)

app.mount('#app')

// Inicializar Web Vitals e disponibilizar globalmente
;(window as any).webVitals = { onCLS, onFCP, onLCP, onFID, onTTFB }

// Log opcional das métricas
onCLS((metric) => console.log('CLS:', metric.value))
onFCP((metric) => console.log('FCP:', metric.value))
onLCP((metric) => console.log('LCP:', metric.value))
onFID((metric) => console.log('FID:', metric.value))
onTTFB((metric) => console.log('TTFB:', metric.value))
