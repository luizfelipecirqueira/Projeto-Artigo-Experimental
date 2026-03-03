# Guia de Execução - Experimento de 14 Dias

<<<<<<< HEAD
**Periodo:** 24/12/2025 a 06/01/2026  
**Duracao:** 1 dia piloto (5h) + 13 dias (12h/dia) = 161 horas totais  
**Objetivo:** Coletar metricas de performance comparando Monolito vs Microfrontends (Vue, React, Angular)
=======
**Período:** 25/12/2025 a 07/01/2026  
**Duração:** 14 dias = 336 horas totais  
**Semana 1 (Dias 1-7):** Vue + React (24h/dia cada = 168h)  
**Semana 2 (Dias 8-14):** Angular (24h/dia cada = 168h)  
**Objetivo:** Coletar métricas de performance comparando Monolito vs Microfrontends
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7

---

## 📋 Estrutura do Experimento

### **SEMANA 1: Vue + React (Dias 1-7)**
- ✅ Monolito Vue
- ✅ Micro-Frontend Vue (Shell + 3 MFEs)
- ✅ Micro-Frontend React (Shell + 3 MFEs)
- ❌ Angular **PULADO** (Node.js 22 incompatível)

### **SEMANA 2: Angular (Dias 8-14)**
*(Requer Node.js 20 instalado via nvm)*
- ✅ Monolito Vue (baseline)
- ✅ Micro-Frontend Angular (Shell + 3 MFEs)

---

## Pré-requisitos

### 1. Verificar Instalações

```powershell
# Node.js (Semana 1)
node --version  # v22.x OK para Vue/React

# .NET SDK
dotnet --version  # Deve ser >= 8.0

# SQL Server
# Deve estar rodando e acessível em localhost
```

### 2. Banco de Dados

**Executar APENAS 1x antes de começar:**

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\backend
.\setup-databases.ps1
```

Isso cria:
- Database: AccountsDB
- Database: TransactionsDB
- Database: BalanceQueryDB
- Tabelas e schemas necessários

---

## ⚙️ Execução Semana 1 (Dias 1-7): Vue + React

### Terminal 1: Backend (manter aberto 24h)

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\backend
.\run-all-services.ps1
```

**Aguarde ~30 segundos** até ver:
- AccountsService rodando em http://localhost:5001
- TransactionsService rodando em http://localhost:5002
- BalanceQueryService rodando em http://localhost:5003

<<<<<<< HEAD
⚠️ **Deixe este terminal aberto durante toda a coleta (5h no dia 1, 12h nos demais)**
=======
⚠️ **Deixe este terminal aberto durante toda a coleta (24 horas)**
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7

---

### Terminal 2: Coleta de Dados (24h por dia)

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\experiment\scripts

<<<<<<< HEAD
# DIA 1 (24/12 - Terca - Vespera de Natal - DIA PILOTO)
.\collect-experiment.ps1 -Day 1 -Hours 5
=======
# DIA 1 (25/12 - Quarta - Natal)
.\collect-experiment.ps1 -Day 1 -Hours 24 -SkipAngular
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7

# DIA 2 (26/12 - Quinta)
.\collect-experiment.ps1 -Day 2 -Hours 24 -SkipAngular

# DIA 3 (27/12 - Sexta)
.\collect-experiment.ps1 -Day 3 -Hours 24 -SkipAngular

# DIA 4 (28/12 - Sábado)
.\collect-experiment.ps1 -Day 4 -Hours 24 -SkipAngular

# DIA 5 (29/12 - Domingo)
.\collect-experiment.ps1 -Day 5 -Hours 24 -SkipAngular

# DIA 6 (30/12 - Segunda)
.\collect-experiment.ps1 -Day 6 -Hours 24 -SkipAngular

# DIA 7 (31/12 - Terça - Véspera de Ano Novo)
```

---

## 🔄 **PAUSA: Preparação Semana 2 (01/01/2026)**

### Instalar Node.js 20 para Angular

1. **Baixar nvm-windows:**
   - https://github.com/coreybutler/nvm-windows/releases/latest
   - Instalar `nvm-setup.exe`

2. **Instalar Node 20:**
   ```powershell
   nvm install 20.18.0
   nvm use 20.18.0
   node --version  # Deve mostrar v20.18.0
   ```

3. **Reinstalar dependências Angular:**
   ```powershell
   cd c:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-angular\mfe-accounts
   Remove-Item node_modules -Recurse -Force
   npm install
   
   # Repetir para mfe-transactions, mfe-reports e shell
   ```

---

## ⚙️ Execução Semana 2 (Dias 8-14): Angular

### Terminal 1: Backend (manter aberto 24h)

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\backend
.\run-all-services.ps1
```

### Terminal 2: Coleta Angular (24h por dia)

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\experiment\scripts

# DIA 8 (01/01 - Quarta - Ano Novo)
.\collect-experiment.ps1 -Day 8 -Hours 24

# DIA 9 (02/01 - Quinta)
.\collect-experiment.ps1 -Day 9 -Hours 24

# DIA 10 (03/01 - Sexta)
.\collect-experiment.ps1 -Day 10 -Hours 24

# DIA 11 (04/01 - Sábado)
.\collect-experiment.ps1 -Day 11 -Hours 24

# DIA 12 (05/01 - Domingo)
.\collect-experiment.ps1 -Day 12 -Hours 24

# DIA 13 (06/01 - Segunda)
.\collect-experiment.ps1 -Day 13 -Hours 24

# DIA 14 (07/01 - Terça - ÚLTIMO DIA)
.\collect-experiment.ps1 -Day 14 -Hours 24
```

---

## O que acontece durante a coleta?

### Por Ciclo (~15 minutos cada):

**Semana 1 (Vue + React):**
1. **Mede builds** (apenas no 1º ciclo do dia):
   - Monolito Vue
   - MFE Vue Shell
   - MFE React Shell

2. **Testa Monolito Vue:**
   - Inicia frontend (porta 3000)
   - Executa testes Cypress (login, contas, transações)
   - Coleta métricas (FCP, LCP, TTI, CLS)
   - Para frontend

3. **Testa MFE Vue:**
   - Inicia 3 MFEs remotos (portas 3001-3003)
   - Inicia MFE Vue Shell (porta 3000)
   - Executa testes Cypress
   - Coleta métricas
   - Para frontend

4. **Testa MFE React:**
   - Inicia 3 MFEs remotos (portas 4001-4003)
   - Inicia MFE React Shell (porta 4000)
   - Executa testes Cypress
   - Coleta métricas
   - Para frontend

5. **Cooldown:** 2 minutos

**Semana 2 (Angular):**
- Mesma estrutura, mas inclui Angular Shell + 3 MFEs (portas 5001-5003)
- Angular precisa de ~4 minutos para compilar (timeout maior)

<<<<<<< HEAD
**Total por ciclo:** ~10 minutos  
**Ciclos em 5h (dia 1 piloto):** ~30 ciclos  
**Ciclos em 12h (dias 2-14):** ~72 ciclos/dia  
**Total em 14 dias:** ~966 ciclos (30 + 13×72)
=======
**Estatísticas:**
- Ciclos por dia (24h): ~96 ciclos
- Total Semana 1: ~672 ciclos (7 dias × 96)
- Total Semana 2: ~672 ciclos (7 dias × 96)
- **TOTAL EXPERIMENTO: ~1344 ciclos**
>>>>>>> 59971962ecde3c552c041c7faf2909c2f6a365c7

---

## Dados Coletados

### Localizacao:

```
experiment/
└── data/
    ├── day1/
    │   ├── build-metrics.json
    │   ├── collection.log
    │   └── (metricas Cypress)
    ├── day2/
    │   └── ...
    └── day14/
        └── ...
```

### Metricas por Frontend:

**1. Build Metrics:**
- Tempo de build (segundos)
- Tamanho do bundle (KB/MB)
- Numero de arquivos JS/CSS

**2. Web Vitals:**
- FCP (First Contentful Paint)
- LCP (Largest Contentful Paint)
- TTI (Time to Interactive)
- CLS (Cumulative Layout Shift)

**3. Testes Cypress:**
- Duracao dos testes
- Sucesso/falha por cenario
- Performance durante navegacao

**4. Banco de Dados SQL Server:**
- ~15.000 contas criadas
- ~30.000 transacoes executadas
- Dados preservados para analise posterior

---

## Acompanhamento Durante a Coleta

### Ver progresso em tempo real:

```powershell
# Em outro terminal (Terminal 3)
Get-Content c:\microfrontend-research\Code\Projeto-Dissertacao\experiment\data\day1\collection.log -Tail 20 -Wait
```

### Verificar arquivos gerados:

```powershell
Get-ChildItem c:\microfrontend-research\Code\Projeto-Dissertacao\experiment\data\day1
```

### Verificar dados no banco:

```sql
-- Total de registros
SELECT 'Accounts' as Tabela, COUNT(*) as Total FROM Accounts
UNION ALL
SELECT 'Transactions', COUNT(*) FROM Transactions
UNION ALL
SELECT 'AccountBalances', COUNT(*) FROM AccountBalances
```

---

## Boas Praticas

### Durante a coleta:

✅ **PODE:**
- Usar o computador para tarefas leves (navegacao, documentos)
- Minimizar os terminais
- Verificar logs periodicamente

❌ **NAO DEVE:**
- Fechar os terminais do backend ou coleta
- Reiniciar o computador
- Rodar jogos ou aplicacoes pesadas
- Atualizar Windows ou outros softwares
- Desligar o computador

### Horario recomendado:

- Sempre iniciar no mesmo horario (ex: 9h da manha)
- Evita variacoes de temperatura da CPU
- Garante consistencia experimental

### Se algo der errado:

1. Verificar logs: `experiment\data\dayN\collection.log`
2. Parar coleta: Ctrl+C no Terminal 2
3. Parar backend: Ctrl+C no Terminal 1
4. Reiniciar e continuar do mesmo dia

---

## Apos 14 Dias (07/01/2026)

### 1. Parar tudo:

```powershell
# Terminal 1 e 2: Ctrl+C
```

### 2. Analisar dados:

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\experiment\scripts
.\analyze-data.ps1
```

### 3. Resultados gerados:

```
experiment/
└── results/
    ├── build-analysis.json
    ├── cypress-analysis.json
    ├── architecture-comparison.json
    └── framework-comparison.json
```

### 4. Estatisticas calculadas:

- Media, mediana, desvio padrao
- Percentis (P25, P75, P90, P95)
- Comparacoes:
  - Monolito vs MFEs
  - Vue vs React vs Angular
  - Metricas por dia (evolucao temporal)

---

## Checklist Diario

**Antes de comecar:**
- [ ] Backend rodando (Terminal 1)
- [ ] SQL Server rodando
- [ ] Fechar apps desnecessarios
- [ ] Verificar espaco em disco (minimo 10 GB)

**Durante:**
- [ ] Terminais abertos
- [ ] Verificar log periodicamente
- [ ] Nao reiniciar o computador

**Apos terminar (12h depois):**
- [ ] Parar backend (Ctrl+C no Terminal 1)
- [ ] Verificar arquivos em data/dayN/
- [ ] Anotar qualquer problema no log

---

## Troubleshooting

### Backend nao inicia:

```powershell
# Verificar portas
netstat -ano | findstr "5001 5002 5003"

# Se houver processos, matar:
Stop-Process -Id <PID> -Force
```

### Frontend nao inicia:

```powershell
# Reinstalar dependencias
cd web\front-end-monolito
Remove-Item node_modules -Recurse -Force
npm install
```

### Metrics Collector falha:

```powershell
# Testar manualmente
cd experiment\scripts
node metrics-collector.mjs

# Em outro terminal:
Invoke-WebRequest -Uri "http://localhost:5000/health"
```

### Script trava:

- Verificar Task Manager (CPU/memoria)
- Fechar outros aplicativos
- Reiniciar o dia atual

---

## Contatos e Referencias

**Documentacao:**
- experiment/config/methodology.md - Metodologia completa
- experiment/config/experiment-config.md - Configuracao do experimento
- experiment/config/guidelines-mapping.md - Mapeamento de guidelines

**Scripts:**
- backend/run-all-services.ps1 - Inicia backend
- experiment/scripts/collect-experiment.ps1 - Coleta principal
- experiment/scripts/analyze-data.ps1 - Analise estatistica

**Dados:**
- experiment/data/ - Dados brutos coletados
- experiment/results/ - Analises estatisticas

---

## Cronograma Completo

| Dia | Data  | Dia Semana | Status | Horas | Observacao |
|-----|-------|------------|--------|-------|------------|
| 1   | 24/12 | Terca      | [ ]    | 5h    | PILOTO/Vesp. Natal|
| 2   | 25/12 | Quarta     | [ ]    | 12h   | Natal      |
| 3   | 26/12 | Quinta     | [ ]    | 12h   |            |
| 4   | 27/12 | Sexta      | [ ]    | 12h   |            |
| 5   | 28/12 | Sabado     | [ ]    | 12h   |            |
| 6   | 29/12 | Domingo    | [ ]    | 12h   |            |
| 7   | 30/12 | Segunda    | [ ]    | 12h   |            |
| 8   | 31/12 | Terca      | [ ]    | 12h   | Vesp. Ano  |
| 9   | 01/01 | Quarta     | [ ]    | 12h   | Ano Novo   |
| 10  | 02/01 | Quinta     | [ ]    | 12h   |            |
| 11  | 03/01 | Sexta      | [ ]    | 12h   |            |
| 12  | 04/01 | Sabado     | [ ]    | 12h   |            |
| 13  | 05/01 | Domingo    | [ ]    | 12h   |            |
| 14  | 06/01 | Segunda    | [ ]    | 12h   | Fim        |

**Total:** 161 horas (5h piloto + 156h coleta)

---

**Ultima Atualizacao:** 24 de Dezembro de 2025  
**Status:** Pronto para execucao  
**Proxima Acao:** Executar Dia 1 (24/12/2025 - Terca)

---

## Comandos Rapidos

```powershell
# Iniciar tudo (copie e cole em sequencia):

# Terminal 1 - Backend
cd c:\microfrontend-research\Code\Projeto-Dissertacao\backend
.\run-all-services.ps1

# Terminal 2 - Coleta (aguarde backend iniciar)
cd c:\microfrontend-research\Code\Projeto-Dissertacao\experiment\scripts
.\collect-experiment.ps1 -Day 1 -Hours 5
```

**Boa sorte! 🚀**
