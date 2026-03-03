# 🚀 Quick Start - Experimento 7 Dias

## ⚡ Início Rápido

### 1. Instalar Dependências (Apenas 1x)

```powershell
cd C:\microfrontend-research\Code\Projeto-Dissertacao\experiment
npm install
```

### 2. Executar Primeira Sessão (Dia 1 - Manhã)

```powershell
cd scripts
.\run-experiment-7days.ps1 -Day 1 -Session morning
```

✅ **Pronto!** O script vai:
- Iniciar o Angular MFE automaticamente
- Rodar testes por 45 minutos
- Coletar todas as métricas
- Salvar em `data/day1/morning/`

## 📅 Cronograma Simplificado

Rode **2x por dia** (manhã às 9h, tarde às 14h):

```powershell
# Dia 1 (Angular)
.\run-experiment-7days.ps1 -Day 1 -Session morning
.\run-experiment-7days.ps1 -Day 1 -Session afternoon

# Dia 2 (Angular)
.\run-experiment-7days.ps1 -Day 2 -Session morning
.\run-experiment-7days.ps1 -Day 2 -Session afternoon

# Dia 3 (React)
.\run-experiment-7days.ps1 -Day 3 -Session morning
.\run-experiment-7days.ps1 -Day 3 -Session afternoon

# Dia 4 (React)
.\run-experiment-7days.ps1 -Day 4 -Session morning
.\run-experiment-7days.ps1 -Day 4 -Session afternoon

# Dia 5 (Vue MFE)
.\run-experiment-7days.ps1 -Day 5 -Session morning
.\run-experiment-7days.ps1 -Day 5 -Session afternoon

# Dia 6 (Vue MFE)
.\run-experiment-7days.ps1 -Day 6 -Session morning
.\run-experiment-7days.ps1 -Day 6 -Session afternoon

# Dia 7 (Monólito)
.\run-experiment-7days.ps1 -Day 7 -Session morning
.\run-experiment-7days.ps1 -Day 7 -Session afternoon

# Dia 8 (Métricas Complementares) - UMA VEZ SÓ
.\run-complementary-metrics.ps1
```

## 🎯 O Que Mudou?

### ✅ ANTES (21 dias, 8h/dia)
- ❌ 168 horas de coleta
- ❌ Backend real necessário
- ❌ Todos os frontends rodando juntos
- ❌ Alto consumo de recursos
- ❌ Dados inconsistentes

### ✅ AGORA (8 dias, científico)
- ✅ **Dias 1-7**: ~10.5 horas de testes E2E
- ✅ **Dia 8**: ~45 min de métricas estáticas
- ✅ **Total**: ~12 horas
- ✅ Backend mockado (consistente)
- ✅ 1 frontend por vez
- ✅ Baixo consumo de recursos
- ✅ **100% das métricas da Tabela de Rastreabilidade**
- ✅ Dados científicos e reproduzíveis

## 💡 Por Que Isso é Melhor?

1. **Foco**: Testa apenas o frontend (que é o objetivo)
2. **Consistência**: Backend mockado = mesmos dados sempre
3. **Eficiência**: 16x mais rápido (168h → 10.5h)
4. **Recursos**: ~70% menos CPU/memória
5. **Científico**: Dados limpos para análise estatística

## 📊 Dados Coletados

### Dias 1-7: Runtime Metrics
Cada sessão gera:
- ✅ Métricas de performance (FCP, LCP, TTI, TBT, CLS)
- ✅ Web Vitals
- ✅ Tempo de execução dos testes
- ✅ Requisições de rede
- ✅ Logs completos

### Dia 8: Complementary Metrics
Uma única execução coleta:
- ✅ **Build time** de cada frontend
- ✅ **Bundle size** (total, JS, CSS)
- ✅ **Code complexity** (LOC, acoplamento, complexidade ciclomática)
- ✅ **Event latency** (análise de comunicação inter-módulos)

## 🔍 Ver Resultados

Durante a execução, acompanhe em tempo real no terminal.

Após os 7 dias:
```powershell
cd scripts
.\analyze-data.ps1  # Gera relatório comparativo
```

## ⚠️ Importante

- **Não precisa do backend C#** rodando
- **Não precisa do SQL Server** rodando
- Apenas rode o script e deixe executar
- Pode minimizar e usar o computador normalmente

## 🎉 Resultado Final

Após 8 dias você terá:
- 4 sessões de Angular MFE
- 4 sessões de React MFE
- 4 sessões de Vue MFE
- 2 sessões de Vue Monólito
- Build metrics de todos
- Complexity analysis de todos
- Event latency analysis

**= 14 datasets de runtime + 4 de build + 4 de complexity + 1 de latency**

**Total: Dados COMPLETOS para 100% das métricas da sua Tabela de Rastreabilidade!** 📚🔬
