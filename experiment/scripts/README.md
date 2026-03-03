# Experiment Scripts

Scripts PowerShell para automação da coleta e análise do experimento.

## 📦 Scripts Disponíveis

### 1. **prepare-experiment.ps1** - Preparação Inicial

Instala todas as dependências necessárias antes de iniciar a coleta.

```powershell
# Instala tudo (experiment + frontends)
.\scripts\prepare-experiment.ps1

# Instala apenas experiment (Cypress + Metrics Collector)
.\scripts\prepare-experiment.ps1 -SkipFrontends
```

**O que faz:**
- Instala dependências do Cypress
- Instala dependências do Metrics Collector
- Instala dependências dos frontends (opcional)
- Verifica ferramentas opcionais (Lighthouse)

---

### 2. **daily-collection.ps1** - Coleta de Um Dia

Executa o pipeline completo de coleta para um único dia.

```powershell
# Coleta completa do dia 1
.\scripts\daily-collection.ps1 -Day 1

# Coleta pulando builds
.\scripts\daily-collection.ps1 -Day 2 -SkipBuilds

# Coleta pulando Cypress
.\scripts\daily-collection.ps1 -Day 3 -SkipCypress

# Coleta pulando Lighthouse
.\scripts\daily-collection.ps1 -Day 4 -SkipLighthouse
```

**Pipeline executado:**
1. ✅ Inicia Metrics Collector (porta 5000)
2. ✅ Executa builds de todos os frontends
3. ✅ Para cada frontend:
   - Inicia servidor
   - Executa testes Cypress
   - Coleta métricas
   - Para servidor
4. ✅ Executa Lighthouse audits (opcional)
5. ✅ Consolida dados do dia
6. ✅ Para todos os processos

**Saída:** `experiment/data/dayN/`

---

### 3. **longitudinal-collection.ps1** - Coleta de 7 Dias

Executa a coleta longitudinal completa (7 dias consecutivos).

```powershell
# Ver cronograma (sem executar)
.\scripts\longitudinal-collection.ps1

# Executar coleta de 7 dias (24h de intervalo)
.\scripts\longitudinal-collection.ps1 -RunNow

# Personalizar dias e intervalo
.\scripts\longitudinal-collection.ps1 -StartDay 1 -EndDay 7 -IntervalHours 24 -RunNow

# Coleta rápida (1 hora de intervalo) para teste
.\scripts\longitudinal-collection.ps1 -IntervalHours 1 -RunNow
```

**Funcionalidades:**
- Executa `daily-collection.ps1` automaticamente
- Aguarda intervalo configurado entre dias
- Gera relatório final em `data/longitudinal-report.json`
- Recuperação de erros por dia

---

### 4. **analyze-data.ps1** - Análise Estatística

Processa e analisa todos os dados coletados.

```powershell
# Analisar todos os 7 dias
.\scripts\analyze-data.ps1

# Analisar dias específicos
.\scripts\analyze-data.ps1 -StartDay 1 -EndDay 3

# Especificar diretório de saída
.\scripts\analyze-data.ps1 -OutputDir ".\experiment\results\custom"
```

**Análises geradas:**

1. **build-analysis.json**
   - Estatísticas de build por frontend
   - Tempo de build (média, mediana, desvio padrão)
   - Tamanho de bundle (média, min, max)

2. **cypress-analysis.json**
   - Métricas de performance (DOM timing, TTFB)
   - Web Vitals (FCP, LCP, CLS)
   - Estatísticas por frontend

3. **architecture-comparison.json**
   - Comparação Monólito vs Microfrontends
   - Métricas agregadas por arquitetura

4. **framework-comparison.json**
   - Comparação Vue vs React vs Angular
   - Métricas agregadas por framework

---

### 5. **measure-build.ps1** - Build Metrics Isolado

Mede tempo de build e tamanho de bundle.

```powershell
# Todos os frontends
.\scripts\measure-build.ps1 -Day 1

# Frontend específico
.\scripts\measure-build.ps1 -Frontend "monolith-vue" -Day 1
.\scripts\measure-build.ps1 -Frontend "mfe-vue-shell" -Day 1
```

**Saída:** `experiment/data/dayN/build-metrics.json`

---

### 6. **run-cypress-tests.ps1** - Testes E2E Isolado

Executa testes Cypress de um frontend específico.

```powershell
# Todos os frontends
.\scripts\run-cypress-tests.ps1 -Frontend "all" -Day 1

# Frontend específico
.\scripts\run-cypress-tests.ps1 -Frontend "monolith" -Day 1
.\scripts\run-cypress-tests.ps1 -Frontend "mfe-vue" -Day 1
.\scripts\run-cypress-tests.ps1 -Frontend "mfe-react" -Day 1
.\scripts\run-cypress-tests.ps1 -Frontend "mfe-angular" -Day 1
```

**Saída:** `experiment/data/dayN/cypress-{frontend}-{timestamp}.json`

---

## 🚀 Fluxo Completo de Execução

### Primeira Vez (Setup)

```powershell
# 1. Preparar ambiente
.\scripts\prepare-experiment.ps1

# 2. Teste piloto (1 dia)
.\scripts\daily-collection.ps1 -Day 1

# 3. Verificar dados
Get-ChildItem .\data\day1

# 4. Se OK, executar 7 dias
.\scripts\longitudinal-collection.ps1 -RunNow

# 5. Analisar resultados
.\scripts\analyze-data.ps1
```

### Coleta Manual (Dia a Dia)

```powershell
# Dia 1
.\scripts\daily-collection.ps1 -Day 1

# Aguardar 24h...

# Dia 2
.\scripts\daily-collection.ps1 -Day 2

# ... continuar até dia 7

# Analisar tudo
.\scripts\analyze-data.ps1
```

---

## 📊 Estrutura de Dados Gerada

```
experiment/
└── data/
    ├── day1/
    │   ├── summary.json              # Resumo do dia
    │   ├── build-metrics.json        # Métricas de build
    │   ├── cypress-monolith-*.json   # Métricas Cypress
    │   ├── cypress-mfe-vue-*.json
    │   ├── cypress-mfe-react-*.json
    │   ├── cypress-mfe-angular-*.json
    │   ├── lighthouse-monolith.json  # Lighthouse audits
    │   └── ...
    ├── day2/
    │   └── ...
    ├── ...
    ├── day7/
    │   └── ...
    ├── longitudinal-report.json      # Relatório 7 dias
    └── results/
        ├── build-analysis.json
        ├── cypress-analysis.json
        ├── architecture-comparison.json
        └── framework-comparison.json
```

---

## ⚙️ Configuração

### Variáveis de Ambiente

```powershell
# Dia da coleta
$env:DAY = 1

# URL do Metrics Collector (padrão: http://localhost:5000)
$env:COLLECTOR_URL = "http://localhost:5000"
```

### Portas Utilizadas

| Serviço               | Porta |
|-----------------------|-------|
| Metrics Collector     | 5000  |
| Monólito Vue          | 3000  |
| MFE Vue Shell         | 3000  |
| MFE React Shell       | 4000  |
| MFE Angular Shell     | 5000  |

**⚠️ Conflito:** Metrics Collector e MFE Angular usam porta 5000. Durante coleta, o Angular será executado em outra porta ou o collector será temporariamente parado.

---

## 🐛 Troubleshooting

### "Metrics Collector falhou ao iniciar"
- Verifique se porta 5000 está livre: `netstat -ano | findstr :5000`
- Pare processos conflitantes

### "Timeout aguardando servidor"
- Verifique se o frontend inicia corretamente manualmente
- Aumente timeout no script (linha `$maxAttempts`)

### "Nenhum dado foi coletado"
- Verifique logs do Metrics Collector
- Verifique permissões de escrita em `experiment/data/`
- Execute um frontend e collector manualmente para debug

### "Build metrics failed"
- Verifique se `npm run build` funciona manualmente
- Limpe `node_modules` e reinstale

---

## 📝 Logs e Debug

### Ver logs do Metrics Collector

```powershell
# Iniciar em modo debug
cd experiment\scripts
node metrics-collector.mjs
```

### Ver dados coletados

```powershell
# Listar arquivos de um dia
Get-ChildItem .\data\day1

# Ver conteúdo de um arquivo
Get-Content .\data\day1\summary.json | ConvertFrom-Json | Format-List
```

### Limpar dados de um dia

```powershell
Remove-Item .\data\day1 -Recurse -Force
```

---

## 🔗 Referências

- [experiment-config.md](../config/experiment-config.md) - Configuração do experimento
- [methodology.md](../config/methodology.md) - Metodologia completa
- [cypress/README.md](../cypress/README.md) - Documentação Cypress
- [instrumentation/README.md](../instrumentation/README.md) - Documentação da instrumentação
