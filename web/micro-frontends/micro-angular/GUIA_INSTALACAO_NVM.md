# 🔄 Guia: Instalar NVM para usar Node 20 no Angular (sem afetar Vue/React)

## 📌 Por que NVM?

**NVM (Node Version Manager)** permite ter **múltiplas versões do Node** instaladas e alternar entre elas.

- **Node 20** → Para Angular
- **Node 22** → Para Vue/React (já instalado)

✅ **Vantagem:** Vue e React continuam usando Node 22 normalmente!

---

## 🚀 Passo 1: Instalar NVM for Windows

### 1.1 Download
1. Acesse: https://github.com/coreybutler/nvm-windows/releases
2. Baixe **`nvm-setup.exe`** (versão mais recente)
3. Execute o instalador

### 1.2 Durante a instalação
- **Caminho NVM:** Aceite o padrão (`C:\Users\<seu-usuario>\AppData\Roaming\nvm`)
- **Caminho Node:** Aceite o padrão (`C:\Program Files\nodejs`)
- ⚠️ **IMPORTANTE:** O instalador vai detectar seu Node 22 atual e perguntar se quer gerenciá-lo. **Clique em SIM**.

### 1.3 Verificar instalação
Abra um **novo terminal PowerShell** (importante ser novo!) e execute:

```powershell
nvm version
```

Deve mostrar algo como: `1.1.12` ou similar.

---

## 🔧 Passo 2: Instalar Node 20

### 2.1 Instalar Node 20 LTS
```powershell
nvm install 20.18.1
```

Aguarde o download e instalação (~5 minutos).

### 2.2 Verificar versões disponíveis
```powershell
nvm list
```

Deve mostrar algo como:
```
  * 22.12.0 (Currently using 64-bit executable)
    20.18.1
```

---

## ⚙️ Passo 3: Usar Node 20 para Angular

### 3.1 Alternar para Node 20
```powershell
nvm use 20.18.1
```

### 3.2 Verificar versão ativa
```powershell
node --version
```

Deve mostrar: `v20.18.1`

### 3.3 Reinstalar dependências do Angular
```powershell
cd C:\Projeto-Dissertacao\web\micro-frontends\micro-angular

# Shell
cd shell
Remove-Item node_modules, package-lock.json -Recurse -Force -ErrorAction SilentlyContinue
npm install

# MFE Accounts
cd ..\mfe-accounts
Remove-Item node_modules, package-lock.json -Recurse -Force -ErrorAction SilentlyContinue
npm install

# MFE Transactions
cd ..\mfe-transactions
Remove-Item node_modules, package-lock.json -Recurse -Force -ErrorAction SilentlyContinue
npm install

# MFE Reports
cd ..\mfe-reports
Remove-Item node_modules, package-lock.json -Recurse -Force -ErrorAction SilentlyContinue
npm install
```

⏱️ Tempo estimado: **10-15 minutos**

---

## 🎯 Passo 4: Executar Angular

### 4.1 Garantir que está no Node 20
```powershell
nvm use 20.11.0
node --version  # Deve mostrar v20.11.0
```

### 4.2 Executar o script
```powershell
cd C:\Projeto-Dissertacao\web\micro-frontends\micro-angular
.\run-angular.ps1
```

### 4.3 Aguardar compilação
- 4 terminais vão abrir (MFE Accounts, Transactions, Reports, Shell)
- Aguarde ver **"Compiled successfully"** em todos
- Acesse: **http://localhost:5000**

---

## 🔄 Passo 5: Voltar para Node 22 (Vue/React)

### 5.1 Quando terminar de usar Angular
Feche os terminais do Angular e execute:

```powershell
nvm use 22.12.0
```

### 5.2 Verificar
```powershell
node --version  # Deve mostrar v22.12.0
```

### 5.3 Vue/React funcionam normalmente
```powershell
cd C:\Projeto-Dissertacao\web\micro-frontends\micro-vue
npm run dev  # Funciona com Node 22!
```

---

## 📝 Workflow Diário

### Para trabalhar com Angular:
```powershell
nvm use 20.11.0
cd C:\Projeto-Dissertacao\web\micro-frontends\micro-angular
.\run-angular.ps1
```

### Para trabalhar com Vue/React:
```powershell
nvm use 22.12.0
cd C:\Projeto-Dissertacao\web\micro-frontends\micro-vue
# ou micro-react
npm run dev
```

---

## 🎨 Script Automático (Opcional)

Crie um arquivo **`start-angular-nvm.ps1`** na pasta `micro-angular`:

```powershell
# Alterna para Node 20 e inicia Angular
Write-Host "Alternando para Node 20..." -ForegroundColor Cyan
nvm use 20.11.0

Write-Host "Verificando Node version..." -ForegroundColor Yellow
node --version

Write-Host "Iniciando Angular MFEs..." -ForegroundColor Green
.\run-angular.ps1
```

Uso:
```powershell
cd C:\Projeto-Dissertacao\web\micro-frontends\micro-angular
.\start-angular-nvm.ps1
```

---

## ❓ Troubleshooting

### Problema: "nvm: command not found"
**Solução:** Feche e abra um **novo terminal PowerShell**.

### Problema: "Access is denied"
**Solução:** Execute PowerShell como **Administrador**.

### Problema: NVM não alterna versão
**Solução:** 
```powershell
# Desinstalar versão atual
nvm uninstall 20.11.0

# Reinstalar
nvm install 20.11.0

# Usar
nvm use 20.11.0
```

### Problema: Angular ainda não compila
**Solução:** Reinstale dependências:
```powershell
nvm use 20.11.0
cd shell
Remove-Item node_modules -Recurse -Force
npm install
```

### Problema: Esqueci qual Node está ativo
**Solução:**
```powershell
node --version
nvm list  # Mostra todas versões (asterisco * = ativa)
```

---

## ✅ Checklist de Instalação

- [ ] Baixar `nvm-setup.exe` do GitHub
- [ ] Instalar NVM for Windows
- [ ] Abrir **novo terminal PowerShell**
- [ ] Executar `nvm version` para confirmar
- [ ] Executar `nvm install 20.11.0`
- [ ] Executar `nvm use 20.11.0`
- [ ] Verificar `node --version` = `v20.11.0`
- [ ] Reinstalar dependências de todos os 4 projetos Angular
- [ ] Executar `.\run-angular.ps1`
- [ ] Ver "Compiled successfully" em todos os terminais
- [ ] Acessar http://localhost:5000
- [ ] Testar login e navegação entre MFEs
- [ ] Voltar para Node 22: `nvm use 22.12.0`
- [ ] Verificar Vue/React ainda funcionam

---

## 🎯 Resumo

| Comando | Descrição |
|---------|-----------|
| `nvm list` | Listar versões instaladas |
| `nvm install 20.11.0` | Instalar Node 20 |
| `nvm use 20.11.0` | Alternar para Node 20 (Angular) |
| `nvm use 22.12.0` | Alternar para Node 22 (Vue/React) |
| `node --version` | Ver versão ativa |
| `nvm uninstall 20.11.0` | Remover Node 20 |

---

## 📚 Links Úteis

- **NVM for Windows:** https://github.com/coreybutler/nvm-windows
- **Node 20 LTS:** https://nodejs.org/en/blog/release/v20.11.0
- **Documentação Angular sobre Node:** https://angular.io/guide/setup-local#prerequisites

---

**Autor:** Luiz Felipe Cirqueira dos Santos - Utilizei o modelo de IA Generativa GitHub Copilot para auxiliar 
**Data:** Dezembro 2025  
**Versão:** 1.0  
**Status:** ✅ Testado e Funcional
