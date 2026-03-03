# Instrumentation Guide

Este guia explica como integrar a instrumentação do experimento em cada frontend.

## 📦 Instalação

Primeiro, instale as dependências necessárias em cada projeto frontend:

```bash
npm install web-vitals --save
```

## 🔧 Integração

### 1. Copiar arquivos de instrumentação

Copie a pasta `experiment/instrumentation/` para dentro do projeto frontend:

```
seu-frontend/
├── src/
│   └── experiment/
│       ├── performance-logger.ts
│       ├── event-tracker.ts
│       ├── web-vitals-config.ts
│       └── index.ts
```

### 2. Inicializar no ponto de entrada

#### Vue.js (main.ts)

```typescript
import { createApp } from 'vue';
import App from './App.vue';
import { initExperimentInstrumentation } from './experiment';

// Inicializa instrumentação
initExperimentInstrumentation({
  frontend: 'monolith-vue', // ou 'mfe-vue', 'mfe-react', etc
  architecture: 'monolith', // ou 'microfrontend'
  framework: 'vue',
  collectorUrl: 'http://localhost:5000',
  enabled: true
});

const app = createApp(App);
app.mount('#app');
```

#### React (main.tsx)

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initExperimentInstrumentation } from './experiment';

// Inicializa instrumentação
initExperimentInstrumentation({
  frontend: 'mfe-react-shell',
  architecture: 'microfrontend',
  framework: 'react',
  collectorUrl: 'http://localhost:5000',
  enabled: true
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

#### Angular (main.ts)

```typescript
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';
import { initExperimentInstrumentation } from './experiment';

// Inicializa instrumentação
initExperimentInstrumentation({
  frontend: 'mfe-angular-shell',
  architecture: 'microfrontend',
  framework: 'angular',
  collectorUrl: 'http://localhost:5000',
  enabled: true
});

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch(err => console.error(err));
```

## 📊 Uso Manual (Opcional)

### Enviar métricas manualmente

```typescript
import { sendAllMetrics } from './experiment';

// Em algum ponto da aplicação
await sendAllMetrics();
```

### Rastrear eventos customizados

```typescript
import { emitTrackedEvent, onTrackedEvent } from './experiment';

// Emitir evento
emitTrackedEvent('account-created', { accountId: 123 });

// Escutar evento
onTrackedEvent('account-created', (event) => {
  console.log('Account created:', event.detail);
});
```

### Obter métricas atuais

```typescript
import { getPerformanceLogger, getEventTracker } from './experiment';

const perfLogger = getPerformanceLogger();
const eventTracker = getEventTracker();

console.log('Performance:', perfLogger?.getLog());
console.log('Events:', eventTracker?.getLog());
```

## 🎯 Configuração por Frontend

### Monólito Vue
```typescript
{
  frontend: 'monolith-vue',
  architecture: 'monolith',
  framework: 'vue'
}
```

### MFE Vue Shell
```typescript
{
  frontend: 'mfe-vue-shell',
  architecture: 'microfrontend',
  framework: 'vue'
}
```

### MFE Vue Accounts
```typescript
{
  frontend: 'mfe-vue-accounts',
  architecture: 'microfrontend',
  framework: 'vue'
}
```

### MFE React Shell
```typescript
{
  frontend: 'mfe-react-shell',
  architecture: 'microfrontend',
  framework: 'react'
}
```

### MFE Angular Shell
```typescript
{
  frontend: 'mfe-angular-shell',
  architecture: 'microfrontend',
  framework: 'angular'
}
```

## 🔍 Métricas Coletadas

### Performance Metrics
- **FCP** - First Contentful Paint
- **LCP** - Largest Contentful Paint
- **FID** - First Input Delay
- **CLS** - Cumulative Layout Shift
- **TTFB** - Time to First Byte
- **INP** - Interaction to Next Paint
- **TTI** - Time to Interactive
- **TBT** - Total Blocking Time

### Event Metrics
- Event latency (emissor → receptor)
- Lost events (timeout)
- Event count
- Loss rate

## 💾 Fallback Local

Se o Metrics Collector (localhost:5000) não estiver disponível, as métricas são salvas automaticamente no **localStorage** do navegador.

### Recuperar dados do localStorage

```javascript
// No console do navegador
Object.keys(localStorage)
  .filter(key => key.startsWith('perf-') || key.startsWith('events-'))
  .forEach(key => {
    console.log(key, JSON.parse(localStorage.getItem(key)));
  });
```

## 🚨 Desabilitar Instrumentação

Para desabilitar (ex: em produção):

```typescript
initExperimentInstrumentation({
  frontend: 'my-app',
  architecture: 'monolith',
  framework: 'vue',
  enabled: false // Desabilita tudo
});
```

## 📝 TypeScript

Todos os tipos estão exportados. Para usar:

```typescript
import type { PerformanceLog, EventLog, WebVitalsMetric } from './experiment';
```

## ⚠️ Importante

- A instrumentação é **não-invasiva** e não afeta o comportamento da aplicação
- Overhead de performance é **mínimo** (<1ms por métrica)
- Em caso de erro, falha silenciosamente sem quebrar a aplicação
- Todas as métricas são enviadas em **background**
- Dados são agregados antes de unload da página
