# Metodologia do Experimento

**Tipo**: Estudo experimental quantitativo comparativo  
**Abordagem**: Medições controladas e repetidas  
**Contexto**: Sistema bancário simulado (Contas, Transações, Saldos)

---

## 1. Questões de Pesquisa

### RQ1: Performance
> Como a arquitetura de microfrontends impacta as métricas de performance em comparação com um monólito, considerando FCP, LCP, TTI e CLS?

### RQ2: Manutenibilidade
> Qual o custo operacional (build time, deploy, testes) de microfrontends versus monólito em um cenário com múltiplos frameworks?

### RQ3: Comunicação
> Qual a latência de comunicação entre módulos em microfrontends comparada à comunicação interna no monólito?

### RQ4: Governança
> Como a arquitetura impacta a capacidade de aplicar padrões técnicos e qualidade de código?

---

## 2. Hipóteses

### H1: Performance
**H1.0**: Não há diferença significativa entre microfrontends e monólito em métricas Web Vitals.  
**H1.1**: Microfrontends apresentam LCP superior devido ao carregamento incremental.

### H2: Build & Deploy
**H2.0**: Não há diferença no tempo total de build.  
**H2.1**: Microfrontends permitem builds paralelos mais rápidos.

### H3: Comunicação
**H3.0**: Não há diferença na latência de comunicação.  
**H3.1**: Microfrontends apresentam maior latência devido ao desacoplamento.

### H4: Testes
**H4.0**: Não há diferença na cobertura de testes.  
**H4.1**: Microfrontends permitem testes mais isolados e rápidos.

---

## 3. Desenho Experimental

### 3.1 Tipo de Experimento

**Comparação controlada multi-sujeito**
- **Sujeitos**: 4 implementações frontend (1 monólito + 3 MFEs)
- **Controle**: Mesmo backend, mesmos dados, mesma máquina
- **Repetição**: 7 dias × 5 execuções = 35 observações por métrica

### 3.2 Fases

#### FASE 1: Comparação entre MFEs
Objetivo: Avaliar impacto do framework (Vue vs React vs Angular)

- Sujeitos: MFE Vue, MFE React, MFE Angular
- Baseline: Arquitetura de microfrontends
- Variável: Framework frontend

#### FASE 2: Comparação MFE vs Monólito
Objetivo: Avaliar impacto da arquitetura

- Sujeitos: MFE Vue vs Monólito Vue
- Baseline: Framework Vue
- Variável: Arquitetura (MFE vs Monolith)

---

## 4. Variáveis

### 4.1 Variáveis Independentes

| Variável         | Valores               | Tipo       |
|------------------|-----------------------|------------|
| Arquitetura      | Monólito, MFE         | Categórica |
| Framework        | Vue, React, Angular   | Categórica |

### 4.2 Variáveis Dependentes

| Categoria      | Métrica            | Unidade | Tipo       |
|----------------|--------------------|---------|------------|
| Performance    | FCP                | ms      | Contínua   |
| Performance    | LCP                | ms      | Contínua   |
| Performance    | TTI                | ms      | Contínua   |
| Performance    | CLS                | score   | Contínua   |
| Performance    | TBT                | ms      | Contínua   |
| Build          | Build Time         | s       | Contínua   |
| Build          | Bundle Size        | KB      | Contínua   |
| Comunicação    | Event Latency      | ms      | Contínua   |
| Testes         | Coverage           | %       | Contínua   |
| Testes         | Duration           | ms      | Contínua   |
| Qualidade      | ESLint Errors      | count   | Discreta   |

### 4.3 Variáveis de Controle

- Máquina física (hardware)
- Sistema operacional e versão
- Navegador e versão
- Horário de coleta
- Conjunto de dados
- Versões de dependências

---

## 5. Procedimento de Coleta

### 5.1 Preparação (1x antes do experimento)

```
1. Fixar versões de todas as dependências
2. Documentar configuração de hardware/software
3. Implementar instrumentação em todos os frontends
4. Criar scripts de automação
5. Executar teste piloto (1 dia)
6. Validar formato de dados
7. Verificar integridade do pipeline
```

### 5.2 Coleta Diária (7 dias consecutivos)

```
Para cada dia D (1 a 7):
  1. Reiniciar máquina
  2. Aguardar 5 minutos (estabilização)
  3. Iniciar backend services
  4. Aguardar 30 segundos (warm-up)
  
  Para cada frontend F (monólito, mfe-vue, mfe-react, mfe-angular):
    Para cada execução E (1 a 5):
      1. Limpar cache do navegador
      2. Executar Lighthouse
      3. Executar testes Cypress
      4. Coletar métricas de build
      5. Coletar métricas de comunicação
      6. Salvar resultado como JSON
      7. Aguardar 60 segundos (cooldown)
  
  5. Consolidar resultados do dia D
  6. Parar todos os serviços
```

### 5.3 Pós-Processamento (após 7 dias)

```
1. Agregar dados de 7 dias
2. Calcular estatísticas descritivas
3. Aplicar testes de significância
4. Gerar visualizações
5. Mapear resultados → guidelines
6. Documentar ameaças à validade
```

---

## 6. Instrumentação

### 6.1 Performance Frontend

**Ferramenta**: Lighthouse CLI + Web Vitals API

```javascript
// Instrumentação em cada frontend
import { onCLS, onFCP, onLCP, onTTI } from 'web-vitals';

function sendMetrics(metric) {
  fetch('http://localhost:5000/metrics', {
    method: 'POST',
    body: JSON.stringify({
      name: metric.name,
      value: metric.value,
      timestamp: Date.now(),
      frontend: 'mfe-vue' // ou mfe-react, etc
    })
  });
}

onFCP(sendMetrics);
onLCP(sendMetrics);
onCLS(sendMetrics);
onTTI(sendMetrics);
```

### 6.2 Comunicação entre Módulos

**Ferramenta**: Performance API + CustomEvents

```javascript
// Emissor
const startTime = performance.now();
window.dispatchEvent(new CustomEvent('account-created', { 
  detail: { accountId: 123 } 
}));

// Receptor
window.addEventListener('account-created', (e) => {
  const latency = performance.now() - startTime;
  logMetric('event_latency', latency);
});
```

### 6.3 Build Metrics

**Ferramenta**: PowerShell + File System

```powershell
# measure-build.ps1
$start = Get-Date
npm run build
$end = Get-Date
$duration = ($end - $start).TotalSeconds

$size = (Get-ChildItem -Path ./dist -Recurse | 
         Measure-Object -Property Length -Sum).Sum / 1KB

@{
  duration = $duration
  size = $size
  timestamp = Get-Date -Format "o"
} | ConvertTo-Json | Out-File "build-metrics.json"
```

---

## 7. Análise de Dados

### 7.1 Estatísticas Descritivas

Para cada métrica M e cada frontend F:
- Média (μ)
- Mediana
- Desvio padrão (σ)
- Mínimo e Máximo
- Percentis (P25, P50, P75, P90, P95)

### 7.2 Comparações

#### Fase 1: MFEs entre si
```
Comparar: mfe-vue vs mfe-react vs mfe-angular
Métricas: Todas
Método: ANOVA ou Kruskal-Wallis (dependendo da normalidade)
```

#### Fase 2: MFE vs Monólito
```
Comparar: mfe-vue vs monolith-vue
Métricas: Todas
Método: t-test pareado ou Wilcoxon (dependendo da normalidade)
```

### 7.3 Testes de Significância

- **Normalidade**: Shapiro-Wilk test
- **Paramétrico**: t-test, ANOVA
- **Não-paramétrico**: Wilcoxon, Kruskal-Wallis
- **Nível de confiança**: 95% (α = 0.05)

### 7.4 Visualizações

- Box plots (distribuições)
- Line charts (séries temporais)
- Bar charts (comparações médias)
- Heatmaps (correlações)

---

## 8. Mapeamento Guidelines → Evidências

| Guideline                              | Métrica Primária  | Métrica Secundária |
|----------------------------------------|-------------------|--------------------|
| Isolamento de escopo                   | Bundle Size       | Build Time         |
| Composição de UI                       | LCP               | FCP                |
| Comunicação via eventos                | Event Latency     | Message Loss       |
| Roteamento independente                | TTI               | Navigation Timing  |
| Governança técnica                     | ESLint Violations | Test Coverage      |
| CI/CD granular                         | Build Time        | Deploy Strategy    |
| Monitoramento por módulo               | Error Rate        | Log Granularity    |
| Versionamento independente             | Bundle Size       | Dependency Conflicts|
| Contratos de interface                 | Integration Errors| API Call Success   |
| Carregamento incremental               | LCP               | CLS                |

---

## 9. Critérios de Qualidade

### 9.1 Validade Interna

**Controle de confundidores**:
- ✅ Mesma máquina
- ✅ Mesmo navegador
- ✅ Mesmo backend
- ✅ Mesmo conjunto de dados
- ✅ Ordem de execução randomizada (dentro do dia)

### 9.2 Validade Externa

**Limitações conhecidas**:
- ❌ Ambiente de desenvolvimento (não produção)
- ❌ Aplicação específica (sistema bancário)
- ❌ Escala limitada (poucos módulos)
- ❌ Máquina única

**Generalização**:
- Resultados aplicáveis a contextos similares
- Replicação recomendada em outros domínios

### 9.3 Validade de Construto

**Alinhamento métrica → conceito**:
- Performance → Web Vitals (padrão da indústria)
- Manutenibilidade → Build time, test coverage
- Acoplamento → Event latency
- Qualidade → ESLint violations

### 9.4 Validade de Conclusão

**Poder estatístico**:
- N = 35 observações por métrica (7 dias × 5 execuções)
- Testes apropriados para distribuição dos dados
- Documentação de effect size (não apenas p-value)

---

## 10. Cronograma

| Fase                  | Duração    | Atividades                          |
|-----------------------|------------|-------------------------------------|
| Preparação            | 2-3 dias   | Setup, instrumentação, teste piloto |
| Coleta de dados       | 7 dias     | Execução automatizada diária        |
| Análise preliminar    | 1 dia      | Verificação de integridade          |
| Análise estatística   | 2-3 dias   | Estatísticas, testes, visualizações |
| Mapeamento guidelines | 1 dia      | Correlação evidências → teoria      |
| Documentação          | 2 dias     | Relatório final, ameaças, conclusões|
| **TOTAL**             | **15-17 dias** |                                 |

---

## 11. Deliverables

1. ✅ Dataset completo (JSON estruturado)
2. ✅ Scripts de automação (reproduzíveis)
3. ✅ Relatórios estatísticos (descritivos e inferenciais)
4. ✅ Visualizações (gráficos comparativos)
5. ✅ Mapeamento guidelines → evidências
6. ✅ Documentação de ameaças à validade
7. ✅ Relatório final metodológico

---

## 12. Referências Metodológicas

- **Web Performance**: Web Vitals (Google), Lighthouse
- **Estatística**: Shapiro-Wilk, t-test, ANOVA, Wilcoxon
- **Experimentação em SE**: Wohlin et al. (Experimentation in Software Engineering)
- **Arquitetura Frontend**: Micro Frontends (Geers, 2020), Guidelines identificadas na literatura

---

**Versão**: 1.0  
**Data**: 21 de Dezembro de 2025  
**Status**: Aprovada para execução
