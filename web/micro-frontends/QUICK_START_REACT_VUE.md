# 🚀 Quick Start - React e Vue MFEs

## ⚠️ Problema e Solução

**PROBLEMA**: O plugin `@originjs/vite-plugin-federation` **NÃO gera** `remoteEntry.js` em modo `dev`. Por isso, os MFEs React e Vue não funcionam com `npm run dev`.

**SOLUÇÃO**: Usar modo **preview** (build + serve) que gera e serve os arquivos corretamente.

---

## 🎯 Opção 1: Script Automático (RECOMENDADO)

### React MFEs

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-react
.\build-and-run-all.ps1
```

Este script irá:
1. ✅ Buildar todos os 4 projetos (shell + 3 MFEs)
2. ✅ Iniciar 4 servidores preview em janelas separadas
3. ✅ Abrir nas portas 4000-4003

### Vue MFEs

```powershell
cd c:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-vue
.\build-and-run-all.ps1
```

Este script irá:
1. ✅ Buildar todos os 4 projetos (shell + 3 MFEs)
2. ✅ Iniciar 4 servidores preview em janelas separadas
3. ✅ Abrir nas portas 3000-3003

---

## 🔧 Opção 2: Manual (Passo a Passo)

### React MFEs

**1. Build de todos os MFEs:**
```powershell
cd micro-react

# Build MFEs
cd mfe-accounts && npm run build && cd ..
cd mfe-transactions && npm run build && cd ..
cd mfe-reports && npm run build && cd ..
cd shell && npm run build && cd ..
```

**2. Iniciar em modo preview (4 terminais):**
```powershell
# Terminal 1 - MFE Accounts
cd mfe-accounts
npm run preview  # Porta 4001

# Terminal 2 - MFE Transactions
cd mfe-transactions
npm run preview  # Porta 4002

# Terminal 3 - MFE Reports
cd mfe-reports
npm run preview  # Porta 4003

# Terminal 4 - Shell
cd shell
npm run preview  # Porta 4000
```

**3. Acessar:**
- Shell: http://localhost:4000

---

### Vue MFEs

**1. Build de todos os MFEs:**
```powershell
cd micro-vue

# Build MFEs
cd mfe-accounts && npm run build && cd ..
cd mfe-transactions && npm run build && cd ..
cd mfe-reports && npm run build && cd ..
cd shell && npm run build && cd ..
```

**2. Iniciar em modo preview (4 terminais):**
```powershell
# Terminal 1 - MFE Accounts
cd mfe-accounts
npm run preview  # Porta 3001

# Terminal 2 - MFE Transactions
cd mfe-transactions
npm run preview  # Porta 3002

# Terminal 3 - MFE Reports
cd mfe-reports
npm run preview  # Porta 3003

# Terminal 4 - Shell
cd shell
npm run preview  # Porta 3000
```

**3. Acessar:**
- Shell: http://localhost:3000

---

## 🔄 Workflow de Desenvolvimento

### Quando fazer rebuild?

Você precisa fazer **rebuild** quando modificar:
- ✅ Código dos componentes MFE
- ✅ Configuração de federation (`vite.config.ts`)
- ✅ Rotas ou exports

### Rebuild rápido de um MFE específico:

```powershell
# React - Rebuild apenas Accounts
cd micro-react\mfe-accounts
npm run build

# O servidor preview detecta automaticamente e recarrega
```

```powershell
# Vue - Rebuild apenas Accounts
cd micro-vue\mfe-accounts
npm run build

# O servidor preview detecta automaticamente e recarrega
```

---

## 📊 Comparação: Dev vs Preview

| Aspecto | `npm run dev` | `npm run preview` |
|---------|---------------|-------------------|
| **remoteEntry.js** | ❌ Não existe | ✅ Gerado |
| **Module Federation** | ❌ Quebrado | ✅ Funciona |
| **Build necessário** | Não | Sim |
| **Hot Reload** | Sim | Limitado |
| **Velocidade** | Rápido | Médio |
| **Para testes Cypress** | ❌ | ✅ |

---

## 🐛 Troubleshooting

### Erro 404 em remoteEntry.js

**Sintoma:**
```
GET http://localhost:4001/assets/remoteEntry.js 404 (Not Found)
```

**Solução:**
```powershell
# 1. Parar todos os servidores (CTRL+C)
# 2. Limpar e rebuildar
cd mfe-accounts
rm -r dist
npm run build
npm run preview
```

### CORS Error

**Sintoma:**
```
Access to fetch blocked by CORS policy
```

**Solução:** Verificar se todos os 4 servidores estão rodando. O shell precisa que TODOS os MFEs estejam disponíveis.

### Build lento

**Dica:** Buildar em paralelo (PowerShell):
```powershell
# React
cd micro-react
Start-Job { cd mfe-accounts; npm run build }
Start-Job { cd mfe-transactions; npm run build }
Start-Job { cd mfe-reports; npm run build }
Get-Job | Wait-Job
```

---

## 📝 Resumo das Portas

| Framework | Shell | Accounts | Transactions | Reports |
|-----------|-------|----------|--------------|---------|
| **Vue** | 3000 | 3001 | 3002 | 3003 |
| **React** | 4000 | 4001 | 4002 | 4003 |
| **Angular** | 6000 | 6001 | 6002 | 6003 |

---

## ✅ Checklist Pré-Teste

Antes de rodar testes Cypress:

- [ ] Todos os 4 MFEs buildados
- [ ] 4 servidores preview rodando
- [ ] Shell acessível no navegador
- [ ] Backend .NET rodando (portas 5001, 5002, 5003)
- [ ] Banco de dados disponível

---

## 🎯 Para Testes de Hoje

**Comando rápido para iniciar tudo:**

```powershell
# React
cd c:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-react
.\build-and-run-all.ps1

# Vue (em outra janela)
cd c:\microfrontend-research\Code\Projeto-Dissertacao\web\micro-frontends\micro-vue
.\build-and-run-all.ps1
```

Aguarde ~30 segundos após os builds e os MFEs estarão prontos! 🚀
