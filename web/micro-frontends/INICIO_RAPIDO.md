
# 🚀 GUIA RÁPIDO - Iniciar React e Vue para Testes

## ✅ Passo Único - Execute o Script Automático

### Para React:
```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-react
.\build-and-run-all.ps1
```

### Para Vue:
```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-vue
.\build-and-run-all.ps1
```

## ⏱️ Tempo Estimado
- Build: ~30-60 segundos
- Inicialização: ~10 segundos
- **Total: ~1-2 minutos até estar pronto**

## 🌐 URLs dos Serviços

### React MFEs
- **Shell**: http://localhost:4000 ← Acesse aqui
- Accounts: http://localhost:4001
- Transactions: http://localhost:4002
- Reports: http://localhost:4003

### Vue MFEs
- **Shell**: http://localhost:3000 ← Acesse aqui
- Accounts: http://localhost:3001
- Transactions: http://localhost:3002
- Reports: http://localhost:3003

## 📝 O que o Script Faz

1. **Build** de todos os 4 projetos (Shell + 3 MFEs)
2. **Inicia** 4 servidores preview em janelas separadas do PowerShell
3. **Mantém** todos rodando simultaneamente

## 🛑 Como Parar

- Feche todas as janelas do PowerShell que foram abertas
- Ou pressione `CTRL+C` em cada uma

## ⚠️ Por Que Não Usar `npm run dev`?

O plugin `@originjs/vite-plugin-federation` **NÃO gera** o arquivo `remoteEntry.js` em modo dev. 
Apenas o modo **preview** (após build) funciona corretamente com Module Federation.

## 🐛 Troubleshooting

### Erro "Port already in use"
```powershell
# Matar processos nas portas React (4000-4003)
Get-Process -Name node | Where-Object {$_.MainWindowTitle -like "*4000*" -or $_.MainWindowTitle -like "*4001*" -or $_.MainWindowTitle -like "*4002*" -or $_.MainWindowTitle -like "*4003*"} | Stop-Process -Force

# Ou para Vue (3000-3003)
Get-Process -Name node | Where-Object {$_.MainWindowTitle -like "*3000*" -or $_.MainWindowTitle -like "*3001*" -or $_.MainWindowTitle -like "*3002*" -or $_.MainWindowTitle -like "*3003*"} | Stop-Process -Force
```

### Build falhou
```powershell
# Limpar e reinstalar dependências
cd mfe-accounts  # ou shell, mfe-transactions, mfe-reports
Remove-Item -Recurse -Force node_modules, dist
npm install
```

### Shell não carrega MFEs
- Verifique se TODOS os 4 servidores estão rodando
- Abra o DevTools (F12) e veja se há erros 404 no console
- Confirme que os builds foram feitos com sucesso

## 🎯 Para Testes Cypress

**Antes de rodar Cypress, garanta que:**
1. ✅ Script build-and-run-all.ps1 foi executado
2. ✅ Todas as 4 janelas do PowerShell estão abertas
3. ✅ Shell está acessível no navegador
4. ✅ Backend .NET está rodando

**Comando Cypress:**
```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\experiment
npm run test:mfe-react  # ou test:mfe-vue
```

## 📊 Status Visual

Você verá 4 janelas do PowerShell:
```
┌─────────────────────────────────┐
│ MFE Accounts Preview Server     │
│ Port: 4001/3001                 │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ MFE Transactions Preview Server │
│ Port: 4002/3002                 │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ MFE Reports Preview Server      │
│ Port: 4003/3003                 │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ Shell Preview Server            │
│ Port: 4000/3000                 │
└─────────────────────────────────┘
```

---

**🎉 Pronto! Agora você pode executar seus testes!**
