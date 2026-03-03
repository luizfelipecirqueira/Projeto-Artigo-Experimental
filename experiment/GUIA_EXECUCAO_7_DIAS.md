# 📅 Guia de Execução - Experimento 7 Dias

## 🎯 Visão Geral

**Objetivo**: Comparar performance de diferentes implementações de microfrontends vs monólito, com backend mockado para garantir consistência.

**Duração**: 7 dias, 2 sessões por dia (manhã e tarde)  
**Tempo por sessão**: 45 minutos  
**Total de coleta**: ~10.5 horas

## 📊 Estrutura do Experimento

### Fase 1: Comparar Stacks de Microfrontends (Dias 1-6)

| Dias | Frontend | Objetivo |
|------|----------|----------|
| 1-2  | **Angular MFE** | Avaliar performance, DX e maturidade do ecossistema |
| 3-4  | **React MFE** | Avaliar flexibilidade, performance e popularidade |
| 5-6  | **Vue MFE** | Avaliar simplicidade, curva de aprendizado |

### Fase 2: Comparar Arquiteturas (Dia 7)

| Dia | Frontend | Objetivo |
|-----|----------|----------|
| 7   | **Vue Monólito** | Baseline para comparar impacto da decomposição |

## 🚀 Como Executar

### Pré-requisitos

1. **Backend mockado** (não precisa rodar o backend real)
2. Node.js instalado
3. PowerShell

### Comandos

**Sessão da Manhã (9h00)**:
```powershell
cd C:\microfrontend-research\Code\Projeto-Dissertacao\experiment\scripts
.\run-experiment-7days.ps1 -Day 1 -Session morning
```

**Sessão da Tarde (14h00)**:
```powershell
cd C:\microfrontend-research\Code\Projeto-Dissertacao\experiment\scripts
.\run-experiment-7days.ps1 -Day 1 -Session afternoon
```

## 📅 Cronograma Completo

### Dia 1 (Angular MFE)
```powershell
# Manhã
.\run-experiment-7days.ps1 -Day 1 -Session morning

# Tarde  
.\run-experiment-7days.ps1 -Day 1 -Session afternoon
```

### Dia 2 (Angular MFE - Repetição)
```powershell
# Manhã
.\run-experiment-7days.ps1 -Day 2 -Session morning

# Tarde
.\run-experiment-7days.ps1 -Day 2 -Session afternoon
```

### Dia 3 (React MFE)
```powershell
# Manhã
.\run-experiment-7days.ps1 -Day 3 -Session morning

# Tarde
.\run-experiment-7days.ps1 -Day 3 -Session afternoon
```

### Dia 4 (React MFE - Repetição)
```powershell
# Manhã
.\run-experiment-7days.ps1 -Day 4 -Session morning

# Tarde
.\run-experiment-7days.ps1 -Day 4 -Session afternoon
```

### Dia 5 (Vue MFE)
```powershell
# Manhã
.\run-experiment-7days.ps1 -Day 5 -Session morning

# Tarde
.\run-experiment-7days.ps1 -Day 5 -Session afternoon
```

### Dia 6 (Vue MFE - Repetição)
```powershell
# Manhã
.\run-experiment-7days.ps1 -Day 6 -Session morning

# Tarde
.\run-experiment-7days.ps1 -Day 6 -Session afternoon
```

### Dia 7 (Vue Monólito)
```powershell
# Manhã
.\run-experiment-7days.ps1 -Day 7 -Session morning

# Tarde
.\run-experiment-7days.ps1 -Day 7 -Session afternoon
```

## 📦 O Que Acontece Durante a Execução

1. **Inicialização** (~2 min)
   - Verifica dependências
   - Inicia MFEs (se aplicável)
   - Inicia Shell/Monólito
   - Aguarda aplicação ficar pronta

2. **Testes em Ciclos** (~43 min)
   - Roda testes Cypress automaticamente
   - Coleta métricas de performance
   - Captura Web Vitals
   - Salva resultados em `data/dayX/morning` ou `afternoon`

3. **Finalização** (~30 seg)
   - Para todos os processos
   - Salva logs
   - Limpa recursos

## 📁 Estrutura de Dados Gerados

```
experiment/
└── data/
    ├── day1/
    │   ├── morning/
    │   │   ├── collection.log
    │   │   ├── cypress-mfe-angular-*.json
    │   │   └── metrics-*.json
    │   └── afternoon/
    │       └── ...
    ├── day2/
    │   └── ...
    ├── day7/
    │   └── ...
```

## 🎯 Métricas Coletadas

### Performance
- **FCP** (First Contentful Paint)
- **LCP** (Largest Contentful Paint)
- **TTI** (Time to Interactive)
- **TBT** (Total Blocking Time)
- **CLS** (Cumulative Layout Shift)

### Rede
- Tempo de carregamento de recursos
- Tamanho dos bundles
- Número de requisições

### Execução
- Tempo de execução dos testes
- Taxa de sucesso/falha
- Memória utilizada (via Performance API)

## 💡 Vantagens do Backend Mockado

✅ **Consistência**: Mesmos dados em todos os testes  
✅ **Velocidade**: Respostas instantâneas (~10ms vs ~100ms)  
✅ **Confiabilidade**: Sem falhas de rede ou banco  
✅ **Isolamento**: Testa apenas o frontend  
✅ **Economia**: Não precisa rodar 3 serviços C# + SQL Server  

## 🔍 Análise dos Resultados

Após os 7 dias, você terá:
- **4 sessões** de Angular MFE
- **4 sessões** de React MFE
- **4 sessões** de Vue MFE
- **2 sessões** de Vue Monólito

Total: **14 sessões** com múltiplos ciclos cada = dados robustos para análise estatística!

## 📊 Próximos Passos

Após a coleta, execute:
```powershell
cd experiment/scripts
.\analyze-data.ps1
```

Isso irá:
- Agregar todos os dados
- Calcular médias, medianas, desvios
- Gerar gráficos comparativos
- Criar relatório final em Markdown

## ⚠️ Troubleshooting

### Porta já em uso
```powershell
# Matar processos na porta específica
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
```

### Aplicação não fica pronta
- Verifique se `node_modules` está instalado
- Aguarde mais tempo (pode demorar no primeiro run)
- Veja logs em `data/dayX/session/collection.log`

### Testes falhando
- Normal ter algumas falhas nos primeiros ciclos
- Backend mockado garante consistência após warm-up
- Verifique credenciais no mock (`lfcs18ts@gmail.com` / `Teste@1234`)

## 🎉 Pronto!

Agora você tem um experimento científico, reproduzível e eficiente! 🚀
