# Cypress E2E Tests - Experimento

Testes End-to-End automatizados com coleta de métricas de performance.

## 📦 Instalação

```powershell
cd experiment
npm install
```

## 🚀 Executar Testes

### Via PowerShell Script

```powershell
# Todos os frontends
.\scripts\run-cypress-tests.ps1 -Day 1

# Frontend específico
.\scripts\run-cypress-tests.ps1 -Frontend "monolith" -Day 1
.\scripts\run-cypress-tests.ps1 -Frontend "mfe-vue" -Day 1
.\scripts\run-cypress-tests.ps1 -Frontend "mfe-react" -Day 1
.\scripts\run-cypress-tests.ps1 -Frontend "mfe-angular" -Day 1
```

### Via npm

```bash
# Monólito Vue (localhost:3000)
npm run test:monolith

# MFE Vue (localhost:3000)
npm run test:mfe-vue

# MFE React (localhost:4000)
npm run test:mfe-react

# MFE Angular (localhost:5000)
npm run test:mfe-angular

# Todos
npm run test:all
```

### Modo Interativo

```bash
npm run cypress:open
```

## 📊 Métricas Coletadas

### Performance API
- **DOM Content Loaded**: Tempo até DOMContentLoaded
- **Load Complete**: Tempo até evento load
- **DOM Interactive**: Tempo até DOM interativo
- **TTFB**: Time to First Byte
- **Resource Count**: Número de recursos carregados
- **Total Transfer Size**: Tamanho total transferido

### Web Vitals (quando disponível)
- **FCP**: First Contentful Paint
- **LCP**: Largest Contentful Paint
- **CLS**: Cumulative Layout Shift
- **FID**: First Input Delay
- **TTFB**: Time to First Byte

### Métricas Customizadas
- **MFE Load Times**: Tempo de carregamento lazy de cada MFE
- **Navigation Time**: Tempo total de navegação multi-página

## 🧪 Testes Implementados

### Monólito Vue
- ✅ Carregamento da homepage
- ✅ Fluxo de login
- ✅ Navegação para contas
- ✅ Navegação para transações
- ✅ Navegação multi-página

### MFE Vue
- ✅ Carregamento do shell
- ✅ Carregamento lazy do MFE accounts
- ✅ Carregamento lazy do MFE transactions
- ✅ Medição de latência de MFEs

### MFE React
- ✅ Carregamento do shell
- ✅ Carregamento lazy do MFE accounts
- ✅ Carregamento lazy do MFE transactions
- ✅ Medição de latência de MFEs

### MFE Angular
- ✅ Carregamento do shell
- ✅ Carregamento lazy do MFE accounts
- ✅ Carregamento lazy do MFE transactions
- ✅ Medição de latência de MFEs

## 📁 Estrutura de Dados

Os dados são salvos em `experiment/data/dayN/` com o formato:

```json
{
  "frontend": "monolith-vue",
  "metrics": {
    "performance": {
      "navigation": {
        "domContentLoaded": 1250.5,
        "loadComplete": 2100.3,
        "domInteractive": 950.2,
        "ttfb": 150.1
      },
      "resources": {
        "count": 45,
        "totalSize": 1024000
      }
    },
    "webVitals": {
      "fcp": 850.2,
      "lcp": 1200.5,
      "cls": 0.05
    },
    "url": "http://localhost:3000",
    "test": "homepage-load"
  },
  "timestamp": 1703174400000
}
```

## 🔧 Comandos Customizados

### `cy.collectPerformanceMetrics(frontend)`
Coleta métricas do Performance API.

```typescript
cy.collectPerformanceMetrics('monolith-vue').then((metrics) => {
  console.log(metrics);
});
```

### `cy.waitForPageLoad()`
Aguarda até que a página esteja completamente carregada.

```typescript
cy.visit('/');
cy.waitForPageLoad();
```

### `cy.collectWebVitals()`
Coleta Web Vitals da página atual.

```typescript
cy.collectWebVitals().then((vitals) => {
  console.log(vitals);
});
```

### `cy.saveMetricsToFile(frontend, metrics)`
Salva métricas em arquivo JSON.

```typescript
cy.saveMetricsToFile('mfe-vue-shell', {
  performance: perfMetrics,
  webVitals: vitals
});
```

## ⚙️ Configuração

### Portas dos Frontends

| Frontend         | Porta | URL                  |
|------------------|-------|----------------------|
| Monólito Vue     | 3000  | http://localhost:3000 |
| MFE Vue Shell    | 3000  | http://localhost:3000 |
| MFE React Shell  | 4000  | http://localhost:4000 |
| MFE Angular Shell| 5000  | http://localhost:5000 |

### Variáveis de Ambiente

```bash
# Dia da coleta (usado para organizar dados)
export DAY=1

# URL do Metrics Collector (opcional)
export COLLECTOR_URL=http://localhost:5000
```

## 🎯 Pré-requisitos

1. **Frontends rodando**: Certifique-se de que os frontends estão ativos nas portas corretas
2. **Metrics Collector**: Opcional, mas recomendado para agregação centralizada
3. **Node.js**: >= 18.0.0
4. **Chrome/Chromium**: Instalado (usado pelo Cypress)

## 🐛 Troubleshooting

### Testes falham com "Page load timeout"
- Verifique se o frontend está rodando na porta correta
- Aumente o `pageLoadTimeout` em `cypress.config.ts`

### Web Vitals não são coletados
- Certifique-se de que a biblioteca `web-vitals` está injetada na aplicação
- Use o fallback do Performance API (automático)

### Métricas não são salvas
- Verifique se o diretório `experiment/data/dayN/` existe
- Verifique permissões de escrita

### Selector não encontrado
- Os testes são genéricos e podem precisar de ajustes
- Atualize os seletores em cada arquivo `.cy.ts`

## 📝 Personalização

Para adicionar novos testes ou ajustar seletores, edite os arquivos em `cypress/e2e/`:

- `monolith-vue.cy.ts`
- `mfe-vue.cy.ts`
- `mfe-react.cy.ts`
- `mfe-angular.cy.ts`

## 🔗 Referências

- [Cypress Documentation](https://docs.cypress.io/)
- [Web Vitals](https://web.dev/vitals/)
- [Performance API](https://developer.mozilla.org/en-US/docs/Web/API/Performance)
