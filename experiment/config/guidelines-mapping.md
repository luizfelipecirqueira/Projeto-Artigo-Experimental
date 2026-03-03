# Mapeamento Guidelines → Evidências Empíricas

**Versão**: 1.0  
**Data**: 21 de Dezembro de 2025  
**Objetivo**: Correlacionar cada guideline de microfrontends com métricas coletadas e evidências quantitativas

---

## 1. Divisão Vertical por Domínio de Negócio

**Categoria**: Arquitetura e Design  
**Guideline Aplicada**: Organização de código e reuso em módulos independentes com baixo acoplamento

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **Bundle Size** (total_size_kb) | measure-build.ps1 | build-analysis.json | MFEs devem ter bundles menores por módulo |
| **Dependency Count** | package.json (cada MFE) | build-metrics.json | MFEs têm dependências isoladas |
| **Build Time** (duration_seconds) | measure-build.ps1 | build-analysis.json | Builds paralelos mais rápidos |

### Critério de Validação
- ✅ **MFEs**: 4 bundles independentes (shell + accounts + transactions + reports)
- ✅ **Monólito**: 1 bundle único contendo todos os módulos

### Evidência Esperada
```json
// build-analysis.json
{
  "mfe-vue-accounts": { "bundle.total_size_kb": 450 },
  "mfe-vue-transactions": { "bundle.total_size_kb": 520 },
  "monolith-vue": { "bundle.total_size_kb": 1950 }
}
```

---

## 2. Isolamento de Escopo

**Categoria**: Arquitetura e Design  
**Guideline Aplicada**: Uso de Web Components / Module Federation para deploy independente

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **JS File Count** (js_count) | measure-build.ps1 | build-metrics.json | MFEs geram remoteEntry.js separados |
| **CSS Size** (css_size_kb) | measure-build.ps1 | build-metrics.json | Estilos isolados por módulo |
| **Build Time** (duration_seconds) | measure-build.ps1 | architecture-comparison.json | Deploy independente = build isolado |

### Critério de Validação
- ✅ **MFEs**: Cada módulo tem remoteEntry.js próprio
- ✅ **Monólito**: Build único com assets compartilhados

### Evidência Esperada
```json
// build-metrics.json
{
  "mfe-vue-shell": { "bundle.js_count": 8 },
  "mfe-vue-accounts": { "bundle.js_count": 6 },
  "monolith-vue": { "bundle.js_count": 21 }
}
```

### Ameaças à Validade
- ⚠️ Não medimos deploy real (apenas build)
- ⚠️ Não medimos interferência entre módulos em runtime

---

## 3. Composição da Interface

**Categoria**: Arquitetura e Design  
**Guideline Aplicada**: Uso de Application Shell para carregamento incremental

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **LCP** (Largest Contentful Paint) | Cypress + web-vitals | cypress-analysis.json | Carregamento do maior elemento |
| **FCP** (First Contentful Paint) | Cypress + web-vitals | cypress-analysis.json | Tempo até primeiro conteúdo |
| **TTI** (Time to Interactive) | performance-logger.ts | cypress-analysis.json | Quando a UI está pronta |
| **CLS** (Cumulative Layout Shift) | Cypress + web-vitals | cypress-analysis.json | Estabilidade visual |

### Critério de Validação
- ✅ **MFEs**: Shell carrega rápido, módulos lazy-load
- ✅ **Monólito**: Renderização completa de uma vez

### Evidência Esperada
```json
// cypress-analysis.json
{
  "mfe-vue": {
    "webVitals.LCP.mean": 1800,
    "webVitals.FCP.mean": 900
  },
  "monolith-vue": {
    "webVitals.LCP.mean": 2500,
    "webVitals.FCP.mean": 1200
  }
}
```

### Testes Cypress
- ✅ `e2e/mfe-vue.cy.ts` - Testa lazy loading de módulos
- ✅ `e2e/monolith-vue.cy.ts` - Testa carregamento completo

---

## 4. Comunicação entre Módulos

**Categoria**: Comunicação  
**Guideline Aplicada**: Eventos customizados / barramento leve para comunicação assíncrona

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **Event Latency** (ms) | event-tracker.ts | event-metrics.json | Tempo entre emit e receive |
| **Message Loss Rate** (%) | event-tracker.ts | event-metrics.json | Eventos não recebidos (timeout 5s) |
| **Event Count** | event-tracker.ts | event-metrics.json | Volume de comunicação |

### Critério de Validação
- ✅ **MFEs**: Comunicação via CustomEvents entre módulos isolados
- ✅ **Monólito**: Comunicação direta via composables/services internos

### Evidência Esperada
```json
// Dados coletados por event-tracker.ts
{
  "mfe-vue": {
    "avg_latency_ms": 15,
    "message_loss_rate": 0.02,
    "total_events": 120
  },
  "monolith-vue": {
    "avg_latency_ms": 2,
    "message_loss_rate": 0.00,
    "total_events": 80
  }
}
```

### Instrumentação
```javascript
// event-tracker.ts rastreia:
- trackEventEmit()
- trackEventReceive()
- calculateLatency()
- detectLostMessages()
```

### Ameaças à Validade
- ⚠️ Comunicação via eventos não foi totalmente implementada nos MFEs atuais
- ⚠️ Pode necessitar simulação de eventos para coleta de dados

---

## 5. Governança Técnica

**Categoria**: Governança Técnica  
**Guideline Aplicada**: Design System e linting para consistência visual e padronização

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **ESLint Violations** | npm run lint (manual) | code-quality.json | Violações de padrão |
| **CSS Consistency** | CSS file size variance | build-metrics.json | Variação entre módulos |
| **Shared Dependencies** | package.json analysis | dependency-analysis.json | Reuso de componentes |

### Critério de Validação
- ✅ **MFEs**: Cada módulo deve seguir mesmas regras ESLint
- ✅ **Monólito**: Consistência garantida por estrutura única

### Evidência Esperada
```json
// code-quality.json (executar manualmente)
{
  "mfe-vue-shell": { "eslint_errors": 2, "eslint_warnings": 5 },
  "mfe-vue-accounts": { "eslint_errors": 1, "eslint_warnings": 3 },
  "monolith-vue": { "eslint_errors": 8, "eslint_warnings": 15 }
}
```

### ⚠️ Limitação Atual
- Não temos coleta automática de métricas de linting
- Não implementamos Design System compartilhado
- **Recomendação**: Adicionar `npm run lint --format json` ao pipeline

---

## 6. Pipelines e Deploy

**Categoria**: Pipelines e Deploy  
**Guideline Aplicada**: CI/CD independente por módulo para deploys paralelos

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **Build Time** (duration_seconds) | measure-build.ps1 | build-analysis.json | Tempo de build individual |
| **Total Build Time** (soma paralela) | measure-build.ps1 | architecture-comparison.json | Build paralelo vs sequencial |
| **Bundle Size** (total_size_kb) | measure-build.ps1 | build-analysis.json | Impacto em deploy |

### Critério de Validação
- ✅ **MFEs**: 4 builds paralelos (shell + 3 módulos)
- ✅ **Monólito**: 1 build único

### Evidência Esperada
```json
// architecture-comparison.json
{
  "monolith": {
    "total_build_time_sequential": 49.03
  },
  "microfrontends": {
    "total_build_time_sequential": 180,
    "total_build_time_parallel": 50,
    "modules": [
      { "name": "shell", "build_time": 48 },
      { "name": "accounts", "build_time": 45 },
      { "name": "transactions", "build_time": 50 },
      { "name": "reports", "build_time": 37 }
    ]
  }
}
```

### Interpretação
- **Sequencial**: MFEs levam ~4x mais tempo
- **Paralelo**: MFEs levam tempo similar ao maior módulo (~50s)
- **Rollback**: MFEs permitem rollback de 1 módulo apenas

---

## 7. Testes e Qualidade

**Categoria**: Testes e Qualidade  
**Guideline Aplicada**: Isolamento de testes por microfrontend para testes E2E independentes

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **Test Duration** (ms) | Cypress reports | cypress-analysis.json | Tempo de execução dos testes |
| **Test Count** | Cypress reports | test-metrics.json | Número de testes por módulo |
| **Coverage** (%) | Instrumentation | coverage-report.json | Cobertura de código |

### Critério de Validação
- ✅ **MFEs**: Testes E2E isolados por módulo (4 arquivos .cy.ts)
- ✅ **Monólito**: Testes E2E integrados (1 arquivo .cy.ts)

### Evidência Esperada
```json
// cypress-analysis.json
{
  "mfe-vue": {
    "test_suites": 4,
    "avg_test_duration_ms": 3500,
    "tests_per_suite": 5
  },
  "monolith-vue": {
    "test_suites": 1,
    "avg_test_duration_ms": 8000,
    "tests_per_suite": 15
  }
}
```

### Testes Implementados
- ✅ `e2e/monolith-vue.cy.ts` - 5 cenários
- ✅ `e2e/mfe-vue.cy.ts` - 5 cenários
- ✅ `e2e/mfe-react.cy.ts` - 5 cenários
- ✅ `e2e/mfe-angular.cy.ts` - 5 cenários

### ⚠️ Limitação Atual
- Não medimos cobertura de código (não configurado)
- **Recomendação**: Adicionar Istanbul/NYC ao pipeline

---

## 8. Monitoramento

**Categoria**: Monitoramento  
**Guideline Aplicada**: Métricas individuais por módulo para visão detalhada

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **Metrics Collection** | metrics-collector.mjs | metrics-*.json | Granularidade de coleta |
| **Error Rate** | Console errors (Cypress) | error-metrics.json | Erros por módulo |
| **Log Granularity** | Estrutura de dados | data/dayN/ | Separação por módulo |

### Critério de Validação
- ✅ **MFEs**: Métricas separadas por shell/accounts/transactions/reports
- ✅ **Monólito**: Métricas agregadas em um único frontend

### Evidência Esperada
```json
// data/day1/ structure
{
  "mfe-vue-shell-metrics.json": {},
  "mfe-vue-accounts-metrics.json": {},
  "mfe-vue-transactions-metrics.json": {},
  "monolith-vue-metrics.json": {}
}
```

### Implementação
- ✅ Metrics Collector em http://localhost:5000
- ✅ Endpoints: /metrics, /events, /build
- ✅ Separação por frontend via query param `?frontend=mfe-vue-accounts`

---

## 9. Escalabilidade Organizacional

**Categoria**: Escalabilidade Organizacional  
**Guideline Aplicada**: Times independentes por domínio para maior autonomia

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **Module Count** | Estrutura de código | architecture-summary.json | Número de módulos independentes |
| **Shared Dependencies** | package.json diff | dependency-analysis.json | Nível de acoplamento |
| **Build Independence** | measure-build.ps1 | build-analysis.json | Capacidade de build isolado |

### Critério de Validação
- ✅ **MFEs**: 4 repositórios/pastas independentes (shell + 3 domínios)
- ✅ **Monólito**: 1 estrutura única

### Evidência Esperada
```json
// architecture-summary.json
{
  "monolith": {
    "module_count": 1,
    "teams_required": 1,
    "coordination_overhead": "low"
  },
  "microfrontends": {
    "module_count": 4,
    "teams_possible": 4,
    "coordination_overhead": "high",
    "autonomy": "high"
  }
}
```

### ⚠️ Limitação Atual
- Métrica qualitativa/organizacional, não quantitativa
- Não medimos impacto direto em produtividade de times
- **Recomendação**: Adicionar métricas de acoplamento via dependency graphs

---

## 10. Segurança

**Categoria**: Segurança  
**Guideline Aplicada**: Sandbox e limitação de acesso entre domínios

### Evidências Quantitativas

| Métrica | Fonte de Coleta | Arquivo de Análise | Interpretação |
|---------|----------------|-------------------|---------------|
| **Scope Isolation** | Module Federation config | security-analysis.json | Exposes vs Shared |
| **Dependency Vulnerabilities** | npm audit (manual) | security-audit.json | CVEs por módulo |
| **Surface Area** | Bundle size + endpoints | build-metrics.json | Superfície de ataque |

### Critério de Validação
- ✅ **MFEs**: Cada módulo expõe apenas componentes necessários
- ✅ **Monólito**: Superfície de ataque concentrada

### Evidência Esperada
```json
// security-audit.json (executar manualmente)
{
  "mfe-vue-accounts": {
    "vulnerabilities": 2,
    "severity": "low",
    "exposed_components": ["AccountsList", "AccountForm"]
  },
  "monolith-vue": {
    "vulnerabilities": 8,
    "severity": "medium",
    "exposed_surface": "all_components"
  }
}
```

### ⚠️ Limitação Atual
- Não implementamos análise de segurança automática
- Não medimos isolamento de contexto em runtime
- **Recomendação**: Adicionar `npm audit --json` ao pipeline

---

## Resumo de Cobertura

| # | Guideline | Métrica Primária | Métrica Secundária | Status Coleta |
|---|-----------|-----------------|-------------------|---------------|
| 1 | Divisão Vertical | Bundle Size | Build Time | ✅ Automático |
| 2 | Isolamento de Escopo | JS File Count | CSS Size | ✅ Automático |
| 3 | Composição da Interface | LCP | FCP, TTI, CLS | ✅ Automático |
| 4 | Comunicação entre Módulos | Event Latency | Message Loss | ⚠️ Parcial (instrumentação existe, mas eventos não implementados) |
| 5 | Governança Técnica | ESLint Violations | CSS Consistency | ❌ Manual (adicionar ao pipeline) |
| 6 | Pipelines e Deploy | Build Time | Bundle Size | ✅ Automático |
| 7 | Testes e Qualidade | Test Duration | Test Count | ✅ Automático |
| 8 | Monitoramento | Metrics Granularity | Log Separation | ✅ Automático |
| 9 | Escalabilidade Organizacional | Module Count | Dependency Coupling | ⚠️ Qualitativo |
| 10 | Segurança | Scope Isolation | Vulnerabilities | ❌ Manual (adicionar npm audit) |

---

## Ações Recomendadas

### Antes da Coleta (Opcional)
1. **Adicionar npm audit** ao pipeline para Guidelines #5 e #10
2. **Implementar eventos customizados** nos MFEs para Guideline #4
3. **Configurar coverage tools** para Guideline #7

### Durante Análise
1. Executar `analyze-data.ps1` para gerar 4 relatórios principais
2. Correlacionar métricas com guidelines usando esta documentação
3. Documentar limitações para cada guideline não totalmente coberta

### Na Dissertação
1. Mapear cada guideline para seção de resultados
2. Explicar limitações de Guidelines #4, #5, #9, #10
3. Sugerir trabalhos futuros para guidelines não totalmente validadas

---

**Última Atualização**: 21 de Dezembro de 2025  
**Próximo Passo**: Executar `.\daily-collection.ps1 -Day 1` para coleta real
