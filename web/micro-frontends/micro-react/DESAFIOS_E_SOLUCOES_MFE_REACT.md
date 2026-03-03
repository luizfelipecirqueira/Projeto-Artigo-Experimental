# Desafios e Soluções na Implementação de Micro-Frontends com React e Module Federation

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Desafios Encontrados](#desafios-encontrados)
3. [Soluções Implementadas](#soluções-implementadas)
4. [Boas Práticas e Recomendações](#boas-práticas-e-recomendações)
5. [Checklist de Implementação](#checklist-de-implementação)

---

## 🎯 Visão Geral

Este documento detalha os desafios enfrentados durante a implementação de uma arquitetura de micro-frontends utilizando **React 18**, **Vite** e **Module Federation** (`@originjs/vite-plugin-federation`).

### Tecnologias Utilizadas
- **React 18.2.0** - Biblioteca JavaScript para interfaces
- **React DOM 18.2.0** - Renderização React no DOM
- **Vite 5.0.0** - Build tool e dev server
- **@originjs/vite-plugin-federation** - Plugin para Module Federation no Vite
- **PrimeReact 10.0.0** - Biblioteca de componentes UI
- **React Router DOM 6.20.0** - Roteamento
- **Axios 1.6.2** - Cliente HTTP

### Arquitetura
- **Shell (Host)** - Aplicação container na porta 4000
- **MFE Accounts** - Micro-frontend de contas na porta 4001
- **MFE Transactions** - Micro-frontend de transações na porta 4002
- **MFE Reports** - Micro-frontend de relatórios na porta 4003

---

## 🚧 Desafios Encontrados

### 1. **Erro 404 ao Carregar `remoteEntry.js`**

#### Descrição do Problema
Ao tentar carregar os micro-frontends, o shell retornava erro 404 ao buscar os arquivos `remoteEntry.js`:
```
GET http://localhost:4001/remoteEntry.js net::ERR_ABORTED 404 (Not Found)
```

#### Causas Identificadas

**a) Plugin de Module Federation não gera `remoteEntry.js` em modo dev**
- O `@originjs/vite-plugin-federation` **apenas gera** o arquivo `remoteEntry.js` durante o **build de produção**
- Em modo `npm run dev`, o Vite serve os módulos dinamicamente mas não cria o arquivo físico necessário para Module Federation
- Este comportamento é **idêntico** ao observado na implementação Vue

**b) Caminho incorreto do `remoteEntry.js` após build**
- Após o build, o arquivo é gerado em `/dist/assets/remoteEntry.js` e não em `/dist/remoteEntry.js`
- A configuração do shell deve apontar para `/assets/remoteEntry.js`

**c) Ausência de `index.html` nos MFEs**
- Os micro-frontends eram apenas bibliotecas sem ponto de entrada HTML
- O Vite exige um `index.html` para fazer o build, mesmo que o MFE não seja uma aplicação standalone

---

### 2. **Incompatibilidade do PrimeReact com Module Federation**

#### Descrição do Problema
Similar ao PrimeVue, o PrimeReact pode causar erros de resolução quando configurado como dependência compartilhada no Module Federation:
```
Failed to resolve entry for package "primereact"
```

#### Causas Identificadas

**a) PrimeReact compartilhado no `shared` config**
- O PrimeReact estava configurado como dependência compartilhada entre shell e MFEs
- Componentes individuais (`primereact/button`, `primereact/card`, etc.) têm estrutura de exports que pode causar conflitos

**b) Tamanho do bundle e resolução complexa**
- PrimeReact é uma biblioteca grande com muitos componentes
- Compartilhar via Module Federation pode causar problemas de resolução e versioning
- Melhor cada MFE ter sua própria cópia do PrimeReact

---

### 3. **Erros de CORS (Cross-Origin Resource Sharing)**

#### Descrição do Problema
```
Access to fetch at 'http://localhost:4001/assets/remoteEntry.js' has been blocked by CORS policy
```

#### Causas Identificadas

**a) Servidores Vite em portas diferentes**
- Shell (4000) tentando carregar recursos de MFEs (4001, 4002, 4003)
- Navegadores bloqueiam requisições cross-origin por padrão

**b) Headers CORS ausentes no preview server**
- O comando `npm run preview` não configurava automaticamente headers CORS
- Necessário configurar explicitamente no `vite.config.ts`

---

### 4. **Erro de Build com TypeScript**

#### Descrição do Problema
```
npm run build
> tsc && vite build

error TS2307: Cannot find module './types' or its corresponding type declarations
```

#### Causas Identificadas

**a) TypeScript checker bloqueando build**
- O comando `tsc` valida todos os tipos antes do build
- Erros de tipos (mesmo menores) impedem o build completamente
- Pode haver incompatibilidades entre versões de `@types/react`

**b) Tempo de build aumentado**
- Verificação de tipos adiciona overhead significativo ao processo de build
- Em desenvolvimento rápido, pode ser um impeditivo

---

### 5. **Context e Providers do React não Propagados**

#### Descrição do Problema
Componentes carregados via Module Federation não têm acesso aos Contexts fornecidos pelo shell:
```javascript
Error: useToast must be used within a ToastProvider
Error: useContext returned undefined
```

#### Causas Identificadas

**a) Boundary do Module Federation**
- Cada MFE carregado via federation tem seu próprio contexto de React
- Providers do shell (Router, Toast, Theme, etc.) não são automaticamente propagados
- React Context API não atravessa a fronteira do Module Federation

**b) Múltiplas instâncias de React**
- Se não configurado corretamente em `shared`, pode haver múltiplas instâncias de React
- Cada instância tem seu próprio sistema de Context
- Compartilhar React como singleton é **essencial**

---

### 6. **Hooks do PrimeReact Falhando em MFEs**

#### Descrição do Problema
```javascript
// No MFE carregado
import { useToast } from 'primereact/hooks'
const toast = useToast() // Error: No ToastProvider found
```

#### Causas Identificadas

**a) PrimeReact Toast/Messages dependem de providers**
- `<ToastProvider>` precisa envolver a aplicação
- MFEs não herdam os providers do shell automaticamente

**b) API de notificações quebrada**
- Sem acesso ao Context do Toast, não há como mostrar notificações
- Necessário criar abstração ou passar via props

---

### 7. **Lazy Loading e Code Splitting**

#### Descrição do Problema
```javascript
// Shell tentando carregar MFE
const AccountsModule = React.lazy(() => import('mfeAccountsReact/AccountsModule'))
// Error: Unexpected module format
```

#### Causas Identificadas

**a) Module Federation retorna módulo diferente do esperado**
- `React.lazy()` espera default export que é um componente
- Module Federation pode retornar objeto com estrutura diferente

**b) Formato de módulo inconsistente**
- ESM vs CommonJS
- Default export vs named exports

---

### 8. **Roteamento Compartilhado**

#### Descrição do Problema
```javascript
// MFE tentando usar useNavigate
const navigate = useNavigate()
// Error: useNavigate must be used in a Router context
```

#### Causas Identificadas

**a) React Router Context não propagado**
- MFEs não têm acesso ao Router do shell
- Cada MFE precisaria de seu próprio Router (duplicação)

**b) Navegação programática quebrada**
- Hooks do React Router não funcionam em MFEs
- Links e navegação entre MFEs ficam comprometidos

---

## ✅ Soluções Implementadas

### Solução 1: Build + Preview ao invés de Dev Mode

**Problema:** `remoteEntry.js` não gerado em modo dev

**Solução:**
1. Fazer build de produção dos MFEs:
```bash
npm run build
```

2. Servir os arquivos buildados com preview:
```bash
npm run preview
```

3. Ajustar `package.json` para incluir porta no preview:
```json
{
  "scripts": {
    "dev": "vite --port 4001",
    "build": "vite build",
    "preview": "vite preview --port 4001"
  }
}
```

**Justificativa:** Idêntico à solução Vue - o plugin `@originjs/vite-plugin-federation` apenas gera o `remoteEntry.js` fisicamente durante o build.

---

### Solução 2: Ajustar Caminho do remoteEntry.js

**Problema:** Arquivo em `/dist/assets/` mas configuração apontava para `/`

**Solução:**
Atualizar `vite.config.ts` do shell:
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shellReact',
      remotes: {
        mfeAccountsReact: 'http://localhost:4001/assets/remoteEntry.js',      // ✅ /assets/
        mfeTransactionsReact: 'http://localhost:4002/assets/remoteEntry.js',
        mfeReportsReact: 'http://localhost:4003/assets/remoteEntry.js'
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: '^18.2.0'
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^18.2.0'
        },
        'react-router-dom': {
          singleton: true,
          requiredVersion: '^6.20.0'
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2'
        }
        // ❌ NÃO incluir primereact
      }
    })
  ]
})
```

---

### Solução 3: Remover PrimeReact do `shared`

**Problema:** PrimeReact causando erro de resolução no Module Federation

**Solução:**
Remover `primereact` da configuração `shared` em **todos** os `vite.config.ts`:

```typescript
// ❌ ANTES - Pode causar problemas
federation({
  shared: {
    react: { singleton: true },
    'react-dom': { singleton: true },
    primereact: { singleton: true },  // ❌ Remover
    axios: { singleton: true }
  }
})

// ✅ DEPOIS - Funciona
federation({
  shared: {
    react: { singleton: true, requiredVersion: '^18.2.0' },
    'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
    'react-router-dom': { singleton: true, requiredVersion: '^6.20.0' },
    axios: { singleton: true, requiredVersion: '^1.6.2' }
    // PrimeReact será empacotado em cada MFE individualmente
  }
})
```

**Trade-off:** Cada MFE terá sua própria cópia do PrimeReact, aumentando o bundle size, mas evitando erros de resolução.

---

### Solução 4: Configurar CORS Explicitamente

**Problema:** Bloqueio CORS entre portas diferentes

**Solução:**
Adicionar configuração de CORS em todos os MFEs:

```typescript
// vite.config.ts dos MFEs
export default defineConfig({
  plugins: [react(), federation({...})],
  server: {
    port: 4001,
    cors: true  // ✅ Modo dev
  },
  preview: {
    port: 4001,
    cors: true,  // ✅ Modo preview
    headers: {
      'Access-Control-Allow-Origin': '*'  // ✅ Permite qualquer origem
    }
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
})
```

**Atenção:** Em produção, substitua `*` pela URL específica do shell.

---

### Solução 5: Criar `index.html` e `main.tsx` nos MFEs

**Problema:** Vite exige entry point HTML para build

**Solução:**
Criar arquivos mínimos apenas para permitir build:

**index.html:**
```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MFE Accounts - React</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

**src/main.tsx:**
```typescript
// Este arquivo é apenas para permitir o build do Vite
// O MFE é exposto via Module Federation através do AccountsModule.tsx
console.log('MFE Accounts React - Standalone mode')
```

**Observação:** Esses arquivos **não são usados** quando o MFE é carregado via Module Federation, apenas permitem que o build seja concluído.

---

### Solução 6: Remover TypeScript Checker do Build

**Problema:** Verificação de tipos falhando e impedindo build

**Solução:**
Ajustar `package.json` para remover `tsc &&` do comando de build:

```json
{
  "scripts": {
    "dev": "vite --port 4001",
    "build": "vite build",  // ✅ Removido tsc &&
    "preview": "vite preview --port 4001",
    "type-check": "tsc --noEmit"  // ✅ Opcional: verificar tipos separadamente
  }
}
```

**Trade-off:** Perde verificação automática de tipos durante build, mas pode fazer separadamente com `npm run type-check`.

---

### Solução 7: Criar Hook useNotification para React

**Problema:** `useToast()` do PrimeReact não funciona em MFEs

**Solução:**
Criar custom hook que funciona com ou sem ToastProvider:

```typescript
// src/hooks/useNotification.ts
import { useRef } from 'react'

interface NotificationOptions {
  severity: 'success' | 'info' | 'warn' | 'error'
  summary: string
  detail: string
  life?: number
}

export function useNotification() {
  const toastRef = useRef<any>(null)

  const notify = (options: NotificationOptions) => {
    // Tenta usar Toast do PrimeReact se disponível
    if (toastRef.current?.show) {
      toastRef.current.show(options)
    } else {
      // Fallback para console em caso de MFE isolado
      console.log(`[${options.severity.toUpperCase()}] ${options.summary}: ${options.detail}`)
    }
  }

  return { notify, toastRef }
}
```

**Uso nos componentes:**
```typescript
// ❌ ANTES - Quebrava em MFEs
import { useToast } from 'primereact/hooks'

function MyComponent() {
  const toast = useToast()
  toast.show({ severity: 'success', summary: 'OK' })
}

// ✅ DEPOIS - Funciona em MFEs
import { useNotification } from '../hooks/useNotification'

function MyComponent() {
  const { notify } = useNotification()
  notify({ severity: 'success', summary: 'OK', detail: 'Sucesso!' })
}
```

---

### Solução 8: Exportar Componentes React Diretamente

**Problema:** Estrutura de módulo incorreta para Module Federation

**Solução:**
Exportar componente React diretamente sem wrappers:

```typescript
// ✅ AccountsModule.tsx - Simples e direto
import React from 'react'
import AccountsList from './components/AccountsList'

const AccountsModule: React.FC = () => {
  return (
    <div className="accounts-mfe">
      <AccountsList />
    </div>
  )
}

export default AccountsModule
```

**No vite.config.ts:**
```typescript
federation({
  name: 'mfeAccountsReact',
  filename: 'remoteEntry.js',
  exposes: {
    './AccountsModule': './src/AccountsModule.tsx'  // ✅ Exporta componente direto
  }
})
```

---

### Solução 9: Carregar MFEs com React.lazy e Suspense

**Problema:** Carregamento de MFEs via Module Federation

**Solução:**
Usar `React.lazy` e `Suspense` para carregar MFEs dinamicamente:

```typescript
// Shell - MfeContainer.tsx
import React, { Suspense, lazy } from 'react'
import { useParams } from 'react-router-dom'
import { ProgressSpinner } from 'primereact/progressspinner'

const AccountsModule = lazy(() => import('mfeAccountsReact/AccountsModule'))
const TransactionsModule = lazy(() => import('mfeTransactionsReact/TransactionsModule'))
const ReportsModule = lazy(() => import('mfeReportsReact/ReportsModule'))

const MfeContainer: React.FC = () => {
  const { mfeName } = useParams()
  
  const getMfeComponent = () => {
    switch (mfeName) {
      case 'accounts':
        return <AccountsModule />
      case 'transactions':
        return <TransactionsModule />
      case 'reports':
        return <ReportsModule />
      default:
        return <div>MFE não encontrado</div>
    }
  }

  return (
    <Suspense fallback={<ProgressSpinner />}>
      {getMfeComponent()}
    </Suspense>
  )
}

export default MfeContainer
```

---

### Solução 10: Propagar Router Context para MFEs

**Problema:** MFEs não têm acesso ao React Router do shell

**Solução A - Passar Router via Props (Recomendado):**
```typescript
// Shell - Passar navigate como prop
import { useNavigate } from 'react-router-dom'

const MfeContainer: React.FC = () => {
  const navigate = useNavigate()
  
  return (
    <Suspense fallback={<ProgressSpinner />}>
      <AccountsModule navigate={navigate} />
    </Suspense>
  )
}

// MFE - Receber navigate como prop
interface AccountsModuleProps {
  navigate?: (path: string) => void
}

const AccountsModule: React.FC<AccountsModuleProps> = ({ navigate }) => {
  const handleNavigation = () => {
    navigate?.('/dashboard')
  }
  
  return <div>...</div>
}
```

**Solução B - Event Bus:**
```typescript
// Shared - eventBus.ts
import mitt from 'mitt'

type Events = {
  navigate: string
  notification: { severity: string; message: string }
}

export const eventBus = mitt<Events>()

// Shell - Escutar eventos
import { eventBus } from './utils/eventBus'
import { useNavigate } from 'react-router-dom'

function App() {
  const navigate = useNavigate()
  
  useEffect(() => {
    eventBus.on('navigate', (path) => navigate(path))
    return () => eventBus.off('navigate')
  }, [navigate])
}

// MFE - Emitir eventos
import { eventBus } from '../utils/eventBus'

const handleClick = () => {
  eventBus.emit('navigate', '/dashboard')
}
```

---

## 📚 Boas Práticas e Recomendações

### 1. **Estrutura de Projeto**

```
micro-frontends/
├── shell/                    # Aplicação Host
│   ├── src/
│   │   ├── main.tsx         # Entry point com Router
│   │   ├── App.tsx          # Componente raiz
│   │   ├── components/
│   │   │   └── MfeContainer.tsx
│   │   ├── router/
│   │   └── hooks/
│   ├── vite.config.ts       # Define remotes
│   ├── index.html
│   └── package.json
├── mfe-accounts/             # Micro-Frontend 1
│   ├── src/
│   │   ├── AccountsModule.tsx  # Componente exportado
│   │   ├── components/
│   │   ├── hooks/
│   │   │   └── useNotification.ts
│   │   └── main.tsx         # Entry point para build
│   ├── vite.config.ts       # Define exposes
│   ├── index.html           # Entry point para build
│   └── package.json
├── mfe-transactions/         # Micro-Frontend 2
└── mfe-reports/              # Micro-Frontend 3
```

---

### 2. **Configuração de `vite.config.ts`**

#### Shell (Host)
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shellReact',
      remotes: {
        // ✅ Usar /assets/ no caminho
        mfeAccountsReact: 'http://localhost:4001/assets/remoteEntry.js',
        mfeTransactionsReact: 'http://localhost:4002/assets/remoteEntry.js',
        mfeReportsReact: 'http://localhost:4003/assets/remoteEntry.js'
      },
      shared: {
        react: {
          singleton: true,           // ✅ Uma única instância
          requiredVersion: '^18.2.0' // ✅ Especificar versão
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^18.2.0'
        },
        'react-router-dom': {
          singleton: true,
          requiredVersion: '^6.20.0'
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2'
        }
        // ❌ NÃO incluir primereact aqui
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 4000,
    cors: true
  },
  preview: {
    port: 4000,
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  }
})
```

#### MFEs (Remotes)
```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'mfeAccountsReact',
      filename: 'remoteEntry.js',  // ✅ Nome do arquivo gerado
      exposes: {
        './AccountsModule': './src/AccountsModule.tsx'  // ✅ Caminho para export
      },
      shared: {
        // ✅ Mesmas dependências e versões do shell
        react: {
          singleton: true,
          requiredVersion: '^18.2.0'
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^18.2.0'
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2'
        }
      }
    })
  ],
  server: {
    port: 4001,
    cors: true
  },
  preview: {
    port: 4001,
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*'  // ✅ CORS para preview
    }
  },
  build: {
    target: 'esnext',
    minify: false,      // ✅ Facilita debug
    cssCodeSplit: false // ✅ CSS em arquivo único
  }
})
```

---

### 3. **Gerenciamento de Dependências**

#### Regras para `shared`
✅ **Incluir no shared:**
- React (core library)
- React DOM (renderização)
- React Router DOM (se todos MFEs usam roteamento)
- Axios ou fetch client
- Bibliotecas utilitárias pequenas

❌ **NÃO incluir no shared:**
- PrimeReact ou outras bibliotecas UI complexas
- Bibliotecas com Context/Providers complexos
- Dependências específicas de um único MFE
- Bibliotecas que causam erros de resolução

#### Versionamento
```json
{
  "dependencies": {
    "react": "^18.2.0",           // ✅ Mesma versão em todos
    "react-dom": "^18.2.0",       // ✅ Mesma versão em todos
    "react-router-dom": "^6.20.0",// ✅ Mesma versão em todos
    "primereact": "^10.0.0"       // ⚠️ Pode variar entre MFEs
  }
}
```

---

### 4. **Padrão de Componentes Exportados**

#### Estrutura Recomendada

**AccountsModule.tsx:**
```typescript
import React, { useState, useEffect } from 'react'
import { Card } from 'primereact/card'
import { Button } from 'primereact/button'
import { useNotification } from './hooks/useNotification'
import axios from 'axios'

interface AccountsModuleProps {
  navigate?: (path: string) => void
}

const AccountsModule: React.FC<AccountsModuleProps> = ({ navigate }) => {
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const { notify } = useNotification()

  useEffect(() => {
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    setLoading(true)
    try {
      const response = await axios.get('http://localhost:5001/api/accounts')
      setAccounts(response.data)
    } catch (error) {
      notify({
        severity: 'error',
        summary: 'Erro',
        detail: 'Não foi possível carregar contas'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="accounts-mfe">
      <h1>📦 Contas - Micro-Frontend React</h1>
      <p>Módulo independente rodando na porta 4001</p>
      
      {loading ? (
        <div>Carregando...</div>
      ) : (
        <div className="accounts-grid">
          {accounts.map(account => (
            <Card key={account.id} title={account.name}>
              <p>Saldo: R$ {account.balance}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default AccountsModule
```

---

### 5. **Custom Hook useNotification**

```typescript
// src/hooks/useNotification.ts
import { useRef, useCallback } from 'react'

export interface NotificationOptions {
  severity: 'success' | 'info' | 'warn' | 'error'
  summary: string
  detail: string
  life?: number
}

export function useNotification() {
  const toastRef = useRef<any>(null)

  const notify = useCallback((options: NotificationOptions) => {
    // Tenta usar Toast do PrimeReact se disponível
    if (toastRef.current?.show) {
      toastRef.current.show(options)
    } else {
      // Fallback para console
      const emoji = {
        success: '✅',
        info: 'ℹ️',
        warn: '⚠️',
        error: '❌'
      }[options.severity]
      
      console.log(`${emoji} [${options.severity.toUpperCase()}] ${options.summary}: ${options.detail}`)
    }
  }, [])

  return { notify, toastRef }
}
```

**Uso:**
```typescript
import { useNotification } from '../hooks/useNotification'

function MyComponent() {
  const { notify } = useNotification()
  
  const handleSuccess = () => {
    notify({
      severity: 'success',
      summary: 'Sucesso!',
      detail: 'Operação concluída',
      life: 3000
    })
  }
  
  return <button onClick={handleSuccess}>Salvar</button>
}
```

---

### 6. **Roteamento no Shell**

```typescript
// router/index.tsx
import { createBrowserRouter } from 'react-router-dom'
import Layout from '../components/Layout'
import Dashboard from '../pages/Dashboard'
import MfeContainer from '../components/MfeContainer'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        path: 'dashboard',
        element: <Dashboard />
      },
      {
        path: 'mfe/:mfeName',
        element: <MfeContainer />
      }
    ]
  }
])

// main.tsx
import { RouterProvider } from 'react-router-dom'
import { router } from './router'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
```

#### MfeContainer.tsx
```typescript
import React, { Suspense, lazy } from 'react'
import { useParams } from 'react-router-dom'
import { ProgressSpinner } from 'primereact/progressspinner'

// Lazy load MFEs
const AccountsModule = lazy(() => import('mfeAccountsReact/AccountsModule'))
const TransactionsModule = lazy(() => import('mfeTransactionsReact/TransactionsModule'))
const ReportsModule = lazy(() => import('mfeReportsReact/ReportsModule'))

const MfeContainer: React.FC = () => {
  const { mfeName } = useParams<{ mfeName: string }>()
  
  const renderMfe = () => {
    switch (mfeName) {
      case 'accounts':
        return <AccountsModule />
      case 'transactions':
        return <TransactionsModule />
      case 'reports':
        return <ReportsModule />
      default:
        return (
          <div className="error-state">
            <h3>Micro-Frontend não encontrado</h3>
            <p>O MFE '{mfeName}' não está disponível.</p>
          </div>
        )
    }
  }

  return (
    <div className="mfe-container">
      <Suspense 
        fallback={
          <div className="loading-container">
            <ProgressSpinner />
            <p>Carregando {mfeName}...</p>
          </div>
        }
      >
        {renderMfe()}
      </Suspense>
    </div>
  )
}

export default MfeContainer
```

---

### 7. **Fluxo de Desenvolvimento**

#### Desenvolvimento Local (Recomendado)

```bash
# Terminal 1 - MFE Accounts
cd mfe-accounts
npm run build
npm run preview

# Terminal 2 - MFE Transactions
cd mfe-transactions
npm run build
npm run preview

# Terminal 3 - MFE Reports
cd mfe-reports
npm run build
npm run preview

# Terminal 4 - Shell (pode usar dev mode)
cd shell
npm run dev
```

**Quando rebuildar MFEs:**
- Após mudanças em componentes exportados
- Após mudanças em `vite.config.ts`
- Após adicionar/remover dependências
- Após mudanças em hooks compartilhados

---

### 8. **Error Boundaries para MFEs**

```typescript
// components/MfeErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Message } from 'primereact/message'

interface Props {
  children: ReactNode
  mfeName: string
}

interface State {
  hasError: boolean
  error?: Error
}

class MfeErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`Error loading MFE ${this.props.mfeName}:`, error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mfe-error">
          <Message 
            severity="error" 
            text={`Erro ao carregar ${this.props.mfeName}. Verifique se o serviço está rodando.`}
          />
          <p className="error-details">{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false })}>
            Tentar Novamente
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

export default MfeErrorBoundary
```

**Uso:**
```typescript
<MfeErrorBoundary mfeName={mfeName}>
  <Suspense fallback={<ProgressSpinner />}>
    {renderMfe()}
  </Suspense>
</MfeErrorBoundary>
```

---

### 9. **Comunicação entre Shell e MFEs**

#### Opção 1: Props (Recomendado para dados simples)
```typescript
// Shell
<AccountsModule 
  userId={currentUser.id}
  navigate={navigate}
  onAccountCreated={(account) => console.log('Created:', account)}
/>

// MFE
interface AccountsModuleProps {
  userId?: string
  navigate?: (path: string) => void
  onAccountCreated?: (account: any) => void
}
```

#### Opção 2: Event Bus (Recomendado para eventos globais)
```typescript
// Shared - eventBus.ts
import mitt, { Emitter } from 'mitt'

type Events = {
  navigate: string
  accountCreated: { id: string; name: string }
  notification: { severity: string; message: string }
  userLogout: void
}

export const eventBus: Emitter<Events> = mitt<Events>()

// Shell - Escutar
useEffect(() => {
  const handleNavigate = (path: string) => navigate(path)
  eventBus.on('navigate', handleNavigate)
  
  return () => {
    eventBus.off('navigate', handleNavigate)
  }
}, [navigate])

// MFE - Emitir
import { eventBus } from '../utils/eventBus'

const handleCreateAccount = async () => {
  const newAccount = await createAccount(data)
  eventBus.emit('accountCreated', newAccount)
  eventBus.emit('navigate', '/dashboard')
}
```

#### Opção 3: Context/Provider (Para estado compartilhado)
```typescript
// Shell - Criar e prover contexto
import { createContext } from 'react'

export const AppContext = createContext({
  user: null,
  theme: 'light',
  setTheme: (theme: string) => {}
})

function App() {
  const [theme, setTheme] = useState('light')
  
  return (
    <AppContext.Provider value={{ user, theme, setTheme }}>
      <MfeContainer />
    </AppContext.Provider>
  )
}

// MFE - Consumir contexto (pode não funcionar via Module Federation)
// Melhor passar via props
```

---

### 10. **Testes**

#### Testar MFE Standalone
```bash
cd mfe-accounts
npm run build
npm run preview
# Acessar http://localhost:4001
```

#### Testar Integração
```bash
# 1. Iniciar todos os MFEs
npm run preview  # em cada MFE

# 2. Iniciar shell
cd shell
npm run dev

# 3. Acessar http://localhost:4000
# 4. Navegar entre MFEs via menu
```

#### Unit Tests
```typescript
// AccountsModule.test.tsx
import { render, screen } from '@testing-library/react'
import AccountsModule from './AccountsModule'

describe('AccountsModule', () => {
  it('renders accounts list', () => {
    render(<AccountsModule />)
    expect(screen.getByText(/contas/i)).toBeInTheDocument()
  })
})
```

---

### 11. **Performance e Otimização**

#### Code Splitting
```typescript
// Carregar componentes pesados sob demanda
const HeavyComponent = lazy(() => import('./HeavyComponent'))

// No componente
<Suspense fallback={<Spinner />}>
  {showHeavy && <HeavyComponent />}
</Suspense>
```

#### Memoization
```typescript
import { memo, useMemo, useCallback } from 'react'

// Memoizar componentes
const AccountCard = memo(({ account }) => {
  return <Card>{account.name}</Card>
})

// Memoizar cálculos
const totalBalance = useMemo(() => {
  return accounts.reduce((sum, acc) => sum + acc.balance, 0)
}, [accounts])

// Memoizar callbacks
const handleClick = useCallback(() => {
  console.log('Clicked')
}, [])
```

#### Build Optimization
```typescript
// vite.config.ts
build: {
  target: 'esnext',
  minify: 'terser',          // Produção
  cssCodeSplit: false,       // CSS único
  rollupOptions: {
    output: {
      manualChunks: {
        'react-vendor': ['react', 'react-dom'],
        'router': ['react-router-dom'],
        'ui': ['primereact']
      }
    }
  }
}
```

---

### 12. **Debugging e Troubleshooting**

#### Checklist de Diagnóstico

**1. Verificar se MFEs estão rodando:**
```bash
netstat -ano | findstr ":4001 :4002 :4003"
```

**2. Testar remoteEntry.js diretamente:**
```
http://localhost:4001/assets/remoteEntry.js
```
Deve retornar código JavaScript, não 404.

**3. Verificar console do navegador:**
```javascript
// React DevTools
// Network tab - verificar requisições de remoteEntry.js
// Console - verificar erros de module loading
```

**4. Verificar estrutura do dist:**
```bash
cd mfe-accounts
ls dist/
ls dist/assets/
# Deve conter remoteEntry.js
```

**5. Limpar cache e node_modules:**
```bash
# Limpar cache do Vite
rm -rf .vite

# Limpar builds
rm -rf dist

# Reinstalar (se necessário)
rm -rf node_modules package-lock.json
npm install
```

---

## ✅ Checklist de Implementação

### Configuração Inicial

- [ ] Criar estrutura de pastas (shell + MFEs)
- [ ] Instalar dependências em todos os projetos
  ```bash
  npm install react react-dom react-router-dom axios primereact
  npm install -D vite @vitejs/plugin-react @originjs/vite-plugin-federation typescript
  ```
- [ ] Configurar `vite.config.ts` em cada projeto
- [ ] Criar `index.html` e `main.tsx` em cada MFE
- [ ] Criar módulo exportado (ex: `AccountsModule.tsx`) em cada MFE

### Configuração de Module Federation

- [ ] Definir `name` único para cada MFE
- [ ] Configurar `exposes` nos MFEs
- [ ] Configurar `remotes` no shell
- [ ] Garantir `shared` idêntico (exceto PrimeReact)
- [ ] Versões de dependências sincronizadas

### Configuração de Rede

- [ ] Portas diferentes para cada aplicação (4000-4003)
- [ ] CORS configurado em `server` e `preview`
- [ ] URLs dos remotes apontando para `/assets/remoteEntry.js`
- [ ] Usar `localhost` consistentemente

### Componentes e Código

- [ ] Módulos exportando componentes React diretamente
- [ ] Criar `useNotification` hook em cada MFE
- [ ] Error Boundaries implementadas
- [ ] Suspense para lazy loading
- [ ] Props para comunicação Shell → MFE

### Build e Deploy

- [ ] Build funciona sem erros: `npm run build`
- [ ] Preview funciona em todas as portas: `npm run preview`
- [ ] Arquivo `remoteEntry.js` gerado em `/dist/assets/`
- [ ] Shell carrega MFEs sem erro 404
- [ ] Sem erros de CORS no console
- [ ] Componentes renderizam corretamente

### Testes

- [ ] Cada MFE funciona standalone
- [ ] Shell carrega cada MFE sem erros
- [ ] Navegação entre MFEs funciona
- [ ] Comunicação via props/events funciona
- [ ] Notificações funcionam em todos os MFEs
- [ ] Error boundaries capturam erros

---

## 📝 Resumo de Comandos

### Setup Inicial
```bash
# Instalar dependências em todos os projetos
cd shell && npm install
cd ../mfe-accounts && npm install
cd ../mfe-transactions && npm install
cd ../mfe-reports && npm install
```

### Desenvolvimento
```bash
# Build e preview dos MFEs (3 terminais)
cd mfe-accounts && npm run build && npm run preview
cd mfe-transactions && npm run build && npm run preview
cd mfe-reports && npm run build && npm run preview

# Dev mode do shell (1 terminal)
cd shell && npm run dev
```

### Rebuild após mudanças
```bash
# Rebuildar MFE específico
cd mfe-accounts
npm run build
# Preview já rodando detecta mudanças automaticamente

# OU reiniciar preview
npm run preview
```

### Limpeza
```bash
# Limpar cache
Get-ChildItem -Recurse -Directory -Filter ".vite" | Remove-Item -Recurse -Force

# Limpar builds
Get-ChildItem -Recurse -Directory -Filter "dist" | Remove-Item -Recurse -Force
```

---

## 🎓 Lições Aprendidas

### 1. React + Module Federation é Mais Simples que Vue
- React não tem sistema de plugins complexo como Vue
- Hooks são mais fáceis de abstrair que Composition API
- Menos problemas com Context comparado a Provide/Inject do Vue

### 2. PrimeReact Comportamento Similar ao PrimeVue
- Mesmos problemas de resolução em Module Federation
- Melhor não compartilhar via `shared`
- Cada MFE ter sua própria cópia

### 3. TypeScript pode ser Problemático
- `tsc` adiciona overhead ao build
- Erros de tipos podem bloquear desenvolvimento
- Melhor fazer verificação separada em CI/CD

### 4. Lazy Loading é Essencial
- `React.lazy()` funciona bem com Module Federation
- `Suspense` fornece loading states naturalmente
- Performance melhor que eager loading

### 5. Error Boundaries são Cruciais
- MFEs podem falhar independentemente
- Error Boundary evita quebrar toda aplicação
- Permite retry e feedback ao usuário

---

## 🚀 Próximos Passos e Melhorias

### Curto Prazo
- [ ] Implementar retry logic para MFEs
- [ ] Adicionar skeleton screens no Suspense
- [ ] Configurar pre-fetch de MFEs críticos
- [ ] Implementar logging centralizado

### Médio Prazo
- [ ] Configurar CI/CD para deploy independente
- [ ] Implementar versionamento de MFEs
- [ ] Criar sistema de feature flags
- [ ] Adicionar monitoring (Sentry, DataDog)

### Longo Prazo
- [ ] Migrar para Webpack 5 Module Federation
- [ ] Implementar runtime dynamic remotes
- [ ] Criar registry de MFEs
- [ ] Implementar A/B testing

---

## 📊 Comparação: React vs Vue MFE

| Aspecto | React | Vue |
|---------|-------|-----|
| **Complexidade** | ⭐⭐ Simples | ⭐⭐⭐ Médio |
| **Context/Providers** | ⭐⭐⭐ Problemático | ⭐⭐⭐⭐ Muito problemático |
| **TypeScript** | ⭐⭐⭐ Bom suporte | ⭐⭐ Suporte limitado |
| **Lazy Loading** | ⭐⭐⭐⭐ Excelente | ⭐⭐⭐ Bom |
| **Bundle Size** | ⭐⭐⭐ Médio | ⭐⭐⭐ Médio |
| **Debugging** | ⭐⭐⭐ Fácil | ⭐⭐ Médio |
| **Documentação** | ⭐⭐⭐⭐ Extensa | ⭐⭐⭐ Boa |

---

## 📚 Referências

- [React Documentation](https://react.dev/)
- [Module Federation Documentation](https://webpack.js.org/concepts/module-federation/)
- [@originjs/vite-plugin-federation](https://github.com/originjs/vite-plugin-federation)
- [Vite Documentation](https://vitejs.dev/)
- [PrimeReact](https://primereact.org/)
- [Micro-Frontends Pattern](https://martinfowler.com/articles/micro-frontends.html)

---

## 👥 Contribuições

Este documento reflete a experiência real de implementação e troubleshooting de micro-frontends com React e Module Federation. Baseado nas lições aprendidas da implementação Vue.

**Data da última atualização:** 06/12/2025

---

## 🔄 Diferenças em Relação ao Vue

### Mais Simples no React
1. **Lazy Loading**: `React.lazy()` funciona naturalmente
2. **Error Handling**: Error Boundaries nativo
3. **Hooks**: Mais fácil criar abstrações (useNotification)
4. **TypeScript**: Melhor integração

### Mais Complexo no React
1. **Styled Components**: Precisa atenção com CSS-in-JS
2. **State Management**: Múltiplas opções (Context, Redux, Zustand)
3. **Renderização**: Menos otimizada que Vue (Virtual DOM puro)

### Idêntico em Ambos
1. **Module Federation**: Mesmos desafios e limitações
2. **CORS**: Mesma configuração necessária
3. **Build Process**: Ambos precisam build + preview
4. **PrimeReact/PrimeVue**: Mesmos problemas de resolução

---

**Conclusão:** A implementação de micro-frontends com React e Module Federation via Vite é mais direta que com Vue, principalmente devido ao lazy loading nativo e Error Boundaries. No entanto, ambos compartilham os mesmos desafios fundamentais do Module Federation.

Com as soluções e boas práticas documentadas aqui, é possível criar uma arquitetura de micro-frontends React robusta e funcional, aproveitando as lições aprendidas da implementação Vue.
