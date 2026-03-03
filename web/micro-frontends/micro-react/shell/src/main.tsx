import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { onCLS, onFCP, onLCP, onFID, onTTFB } from 'web-vitals'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import { EventBusProvider } from './contexts/EventBusContext'

import 'primereact/resources/themes/lara-light-blue/theme.css'
import 'primereact/resources/primereact.min.css'
import 'primeicons/primeicons.css'
import 'primeflex/primeflex.css'
import './styles/main.css'

// Inicializar Web Vitals e disponibilizar globalmente
;(window as any).webVitals = { onCLS, onFCP, onLCP, onFID, onTTFB }

// Log opcional das métricas
onCLS((metric) => console.log('CLS:', metric.value))
onFCP((metric) => console.log('FCP:', metric.value))
onLCP((metric) => console.log('LCP:', metric.value))
onFID((metric) => console.log('FID:', metric.value))
onTTFB((metric) => console.log('TTFB:', metric.value))

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <EventBusProvider>
          <App />
        </EventBusProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
