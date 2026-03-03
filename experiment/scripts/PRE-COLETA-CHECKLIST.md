# ✅ Checklist Pré-Coleta (OBRIGATÓRIO)

## 🔧 Configurações do Sistema Windows

### 1. Aumentar Arquivo de Paginação (CRÍTICO)

**Problema:** Script falha após ~3 horas com erro "arquivo de paginação muito pequeno"

**Solução:**
```powershell
# 1. Abrir Configurações do Sistema
SystemPropertiesAdvanced

# 2. Na aba "Avançado", clicar em "Configurações" (Desempenho)
# 3. Aba "Avançado" → "Memória Virtual" → "Alterar"
# 4. DESMARCAR "Gerenciar automaticamente..."
# 5. Configurar MANUALMENTE:
#    - Tamanho inicial: 16384 MB (16 GB)
#    - Tamanho máximo: 32768 MB (32 GB)
# 6. Clicar "Definir" → "OK" → REINICIAR O PC
```

**Verificar se funcionou:**
```powershell
Get-CimInstance Win32_PageFileUsage | Select-Object Name, AllocatedBaseSize, CurrentUsage
```

---

## 🧹 Limpeza de Processos

Antes de iniciar a coleta, matar processos órfãos:

```powershell
# Matar todos processos node/npm/chrome
Get-Process node, npm, chrome, msedge -ErrorAction SilentlyContinue | Stop-Process -Force

# Verificar portas livres
netstat -ano | findstr "3000 3001 3002 3003 4000 4001 4002 4003 5000 5001 5002 5003"
```

---

## 🎯 Ajustes Realizados no Script

### ✅ Correções Implementadas:

1. **Angular MFEs:** Agora usa `npm run start` (não `dev`)
2. **Timeout aumentado:** 2min → 4min para Angular
3. **Verificações null:** Evita crash ao parar processos
4. **Limpeza automática:** A cada 5 ciclos limpa memória
5. **Health check melhorado:** Detecção mais robusta de MFEs prontos

### 📊 Sugestão de Ciclos

Para teste piloto de 8 horas:
- **Antes:** ~48 ciclos (falha no ciclo 23)
- **Agora:** Reduzir para **30 ciclos** (16 minutos cada)
- Aumentar cooldown de 2min → 3min

---

## 🚀 Ordem de Execução

### 1. Backend (Terminal 1)
```powershell
cd backend
.\run-all-services.ps1
# Aguardar todos os 3 serviços ficarem prontos
```

### 2. Verificar SQL Server
```powershell
# Testar conexão
sqlcmd -S localhost -U sa -P "SuaSenha123!"
# Se funcionar, está OK
```

### 3. Teste Manual Angular (Terminal 2)
```powershell
cd web\micro-frontends\micro-angular\mfe-accounts
npm run start
# Abrir http://localhost:5001 no navegador
# DEVE aparecer a aplicação funcionando
```

### 4. Iniciar Coleta (Terminal 3)
```powershell
cd experiment\scripts
.\collect-experiment.ps1 -Day 1 -Hours 8
```

---

## 🔍 Monitoramento Durante Coleta

### Ver uso de memória:
```powershell
# Rodar em outro terminal
while ($true) {
    $mem = Get-Process node, npm | Measure-Object WorkingSet64 -Sum
    $memGB = [math]::Round($mem.Sum / 1GB, 2)
    Write-Host "Memória usada: $memGB GB" -ForegroundColor Cyan
    Start-Sleep -Seconds 30
}
```

### Ver processos ativos:
```powershell
Get-Process node, npm | Select-Object Id, ProcessName, WorkingSet64, StartTime
```

---

## ⚠️ Sinais de Problema

**Parar imediatamente se:**
- Memória total > 90%
- Mais de 50 processos node/npm
- Disco C: < 5GB livre
- Erros de "paginação" aparecerem

**Comando de emergência:**
```powershell
# Matar TUDO
Stop-Process -Name node, npm, chrome, msedge -Force -ErrorAction SilentlyContinue
```

---

## 📝 Logs e Dados

Arquivos gerados em:
```
experiment\data\day1\
├── collection.log          # Log completo
├── metrics\                # Métricas coletadas
├── cypress-results\        # Resultados dos testes
└── builds\                 # Tempos de build
```

---

## ✨ Melhorias Aplicadas

| Problema Original | Solução Implementada | Status |
|------------------|---------------------|--------|
| Angular timeout 2min | Timeout 4min + script correto | ✅ |
| Memória esgotada | Limpeza a cada 5 ciclos | ✅ |
| Processos null | Verificações defensivas | ✅ |
| Cypress falha | Consequência da memória (resolvido) | ✅ |
| Vazamento processos | Limpeza automática de órfãos | ✅ |

---

**✅ Pronto para novo teste piloto!**
