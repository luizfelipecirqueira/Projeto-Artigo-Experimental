# Desafios e Soluções na Implementação de Micro-Frontends com Vue 3 e Module Federation

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Desafios Encontrados](#desafios-encontrados)
3. [Soluções Implementadas](#soluções-implementadas)
4. [Boas Práticas e Recomendações](#boas-práticas-e-recomendações)
5. [Checklist de Implementação](#checklist-de-implementação)

---

## 🎯 Visão Geral

Este documento detalha os desafios enfrentados durante a implementação de uma arquitetura de micro-frontends utilizando **Vue 3**, **Vite** e **Module Federation** (`@originjs/vite-plugin-federation`).

### Tecnologias Utilizadas
- **Vue 3.4.0** - Framework JavaScript reativo
- **Vite 5.4.21** - Build tool e dev server
- **@originjs/vite-plugin-federation** - Plugin para Module Federation no Vite
- **PrimeVue 3.48.0** - Biblioteca de componentes UI
- **Pinia 2.1.7** - Gerenciamento de estado
- **Vue Router 4.2.5** - Roteamento

### Arquitetura
- **Shell (Host)** - Aplicação container na porta 3000
- **MFE Accounts** - Micro-frontend de contas na porta 3001
- **MFE Transactions** - Micro-frontend de transações na porta 3002
- **MFE Reports** - Micro-frontend de relatórios na porta 3003

---

## 🚧 Desafios Encontrados

### 1. **Erro 404 ao Carregar `remoteEntry.js`**

#### Descrição do Problema
Ao tentar carregar os micro-frontends, o shell retornava erro 404 ao buscar os arquivos `remoteEntry.js`:
```
GET http://localhost:3001/remoteEntry.js net::ERR_ABORTED 404 (Not Found)
```

#### Causas Identificadas

**a) Plugin de Module Federation não gera `remoteEntry.js` em modo dev**
- O `@originjs/vite-plugin-federation` **apenas gera** o arquivo `remoteEntry.js` durante o **build de produção**
- Em modo `npm run dev`, o Vite serve os módulos dinamicamente mas não cria o arquivo físico necessário para Module Federation

**b) Caminho incorreto do `remoteEntry.js` após build**
- Após o build, o arquivo era gerado em `/dist/assets/remoteEntry.js` e não em `/dist/remoteEntry.js`
- A configuração do shell apontava para o caminho errado

**c) Ausência de `index.html` nos MFEs**
- Os micro-frontends eram apenas bibliotecas sem ponto de entrada HTML
- O Vite exige um `index.html` para fazer o build, mesmo que o MFE não seja uma aplicação standalone

---

### 2. **Incompatibilidade do PrimeVue com Module Federation**

#### Descrição do Problema
Erro ao iniciar o shell em modo dev:
```
Failed to resolve entry for package "primevue". 
The package may have incorrect main/module/exports specified in its package.json.
```

#### Causas Identificadas

**a) PrimeVue compartilhado no `shared` config**
- O PrimeVue estava configurado como dependência compartilhada entre shell e MFEs
- O `package.json` do PrimeVue possui estrutura de exports complexa que não funciona bem com Module Federation

**b) Incompatibilidade de resolução de módulos**
- O plugin de federation tenta pré-processar e compartilhar o PrimeVue, mas falha ao resolver seus sub-módulos
- PrimeVue exporta componentes individuais (`primevue/button`, `primevue/card`, etc.) que não são detectados corretamente

---

### 3. **Erros de CORS (Cross-Origin Resource Sharing)**

#### Descrição do Problema
```
strict-origin-when-cross-origin
Access to fetch at 'http://localhost:3001/remoteEntry.js' has been blocked by CORS policy
```

#### Causas Identificadas

**a) Servidores Vite em portas diferentes**
- Shell (3000) tentando carregar recursos de MFEs (3001, 3002, 3003)
- Navegadores bloqueiam requisições cross-origin por padrão

**b) Headers CORS ausentes no preview server**
- O comando `npm run preview` não configurava automaticamente headers CORS
- Necessário configurar explicitamente no `vite.config.ts`

---

### 4. **Conflito IPv4 vs IPv6**

#### Descrição do Problema
- Servidores Vite escutando apenas em `[::1]:3001` (IPv6)
- Shell tentando acessar via `localhost` ou `127.0.0.1` (IPv4)
- Inconsistência resultava em 404 mesmo com servidores rodando

#### Causas Identificadas

**a) Configuração padrão do Vite**
- Vite pode usar IPv6 por padrão em alguns sistemas Windows
- Browsers podem preferir IPv4 ao resolver `localhost`

**b) Inconsistência na configuração de `remotes`**
- URLs dos remotes usando `localhost` mas servidores em `127.0.0.1` ou vice-versa

---

### 5. **Erro "No PrimeVue Toast provided!"**

#### Descrição do Problema
```javascript
Error: No PrimeVue Toast provided!
at useToast (__federation_expose__c-AdVlirzq.js:10:11)
```

#### Causas Identificadas

**a) Providers do PrimeVue não propagados via Module Federation**
- O shell tem PrimeVue configurado com `app.use(ToastService)`
- Componentes carregados via Module Federation **não herdam automaticamente** os providers do Vue
- Cada MFE carregado é um contexto isolado sem acesso aos plugins da aplicação host

**b) Injeção de dependências quebrada**
- Vue usa `provide/inject` para compartilhar instâncias
- Module Federation cria boundary que impede propagação de contexto

---

### 6. **Erro "Component is missing template or render function"**

#### Descrição do Problema
```
Component is missing template or render function
Component that was made reactive: {name: 'AccountsListView', ...}
```

#### Causas Identificadas

**a) Bootstrap incorreto do componente**
- Uso de `defineComponent` + `h()` criava um wrapper desnecessário
- O componente Vue era transformado em reactive object ao invés de ser exportado diretamente

**b) Double wrapping de componentes**
- `defineAsyncComponent` sendo usado junto com `defineComponent`
- Causava perda da função de render do componente original

---

### 7. **Erro "injection Symbol() not found"**

#### Descrição do Problema
```
[Vue warn]: injection "Symbol()" not found
```

#### Causas Identificadas

**a) Símbolos do PrimeVue não disponíveis no contexto do MFE**
- PrimeVue usa símbolos internos para injeção de dependências
- MFEs carregados via federation não têm acesso a esses símbolos

---

### 8. **Processo de Build Complexo**

#### Descrição do Problema
- `npm run build` falhando com erro de `vue-tsc`
```
throw err;
Search string not found: "/supportedTSExtensions = .*(?=;)/"
```

#### Causas Identificadas

**a) Incompatibilidade de versão do vue-tsc**
- Versão do `vue-tsc` incompatível com Node.js 22.12.0
- Verificação de tipos falhava antes do build do Vite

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
    "dev": "vite --port 3001",
    "build": "vite build",
    "preview": "vite preview --port 3001"
  }
}
```

**Justificativa:** O plugin `@originjs/vite-plugin-federation` apenas gera o `remoteEntry.js` fisicamente durante o build. Em modo dev, ele tenta servir dinamicamente mas não funciona corretamente com múltiplos MFEs.

---

### Solução 2: Ajustar Caminho do remoteEntry.js

**Problema:** Arquivo em `/dist/assets/` mas configuração apontava para `/`

**Solução:**
Atualizar `vite.config.ts` do shell:
```typescript
federation({
  name: 'shell',
  remotes: {
    mfeAccounts: 'http://localhost:3001/assets/remoteEntry.js',      // ✅ /assets/
    mfeTransactions: 'http://localhost:3002/assets/remoteEntry.js',
    mfeReports: 'http://localhost:3003/assets/remoteEntry.js'
  },
  // ...
})
```

**Importante:** Verificar onde o Vite coloca o arquivo após build:
```bash
ls dist/
ls dist/assets/
```

---

### Solução 3: Remover PrimeVue do `shared`

**Problema:** PrimeVue causando erro de resolução no Module Federation

**Solução:**
Remover `primevue` da configuração `shared` em **todos** os `vite.config.ts`:

```typescript
// ❌ ANTES - Causava erro
federation({
  shared: {
    vue: { singleton: true },
    'vue-router': { singleton: true },
    pinia: { singleton: true },
    primevue: { singleton: true },  // ❌ Remover
    axios: { singleton: true }
  }
})

// ✅ DEPOIS - Funciona
federation({
  shared: {
    vue: { singleton: true, requiredVersion: '^3.4.0' },
    'vue-router': { singleton: true, requiredVersion: '^4.2.5' },
    pinia: { singleton: true, requiredVersion: '^2.1.7' },
    axios: { singleton: true, requiredVersion: '^1.6.2' }
  }
})
```

**Resultado:** Cada MFE empacota sua própria cópia do PrimeVue, evitando conflitos de resolução.

---

### Solução 4: Limpar Cache do Vite

**Problema:** Configurações antigas em cache causando comportamento inconsistente

**Solução:**
```powershell
# Remover pastas .vite recursivamente
Get-ChildItem -Recurse -Directory -Filter ".vite" | Remove-Item -Recurse -Force
```

**Quando aplicar:**
- Após mudanças em `vite.config.ts`
- Quando comportamento não reflete código atual
- Após mudanças em dependências do `package.json`

---

### Solução 5: Configurar CORS Explicitamente

**Problema:** Bloqueio CORS entre portas diferentes

**Solução:**
Adicionar configuração de CORS em todos os MFEs:

```typescript
// vite.config.ts dos MFEs
export default defineConfig({
  server: {
    port: 3001,
    cors: true  // ✅ Modo dev
  },
  preview: {
    port: 3001,
    cors: true,  // ✅ Modo preview
    headers: {
      'Access-Control-Allow-Origin': '*'  // ✅ Permite qualquer origem
    }
  }
})
```

**Atenção:** Em produção, substitua `*` pela URL específica do shell.

---

### Solução 6: Garantir Consistência IPv4/IPv6

**Problema:** Inconsistência entre endereços IPv4 e IPv6

**Solução:**
Usar **sempre** `localhost` (deixar Vite resolver):

```typescript
// ✅ Recomendado - deixar localhost ser resolvido automaticamente
remotes: {
  mfeAccounts: 'http://localhost:3001/assets/remoteEntry.js'
}

// ❌ Evitar forçar IP específico (pode causar problemas)
remotes: {
  mfeAccounts: 'http://127.0.0.1:3001/assets/remoteEntry.js'
}
```

**Não** adicionar `host: '127.0.0.1'` no `vite.config.ts` a menos que estritamente necessário.

---

### Solução 7: Criar Composable `useNotification`

**Problema:** `useToast()` do PrimeVue não funciona em MFEs

**Solução:**
Criar composable que funciona com ou sem providers:

```typescript
// src/composables/useNotification.ts
import { getCurrentInstance } from 'vue'

export function useNotification() {
  const instance = getCurrentInstance()
  
  const notify = (options: { 
    severity: string
    summary: string
    detail: string
    life?: number 
  }) => {
    // Tenta usar Toast do PrimeVue se disponível
    const toast = instance?.appContext.config.globalProperties.$toast
    
    if (toast) {
      toast.add(options)
    } else {
      // Fallback para console em caso de MFE isolado
      console.log(`[${options.severity.toUpperCase()}] ${options.summary}: ${options.detail}`)
    }
  }
  
  return { notify }
}
```

**Uso nos componentes:**
```typescript
// ❌ ANTES - Quebrava em MFEs
import { useToast } from 'primevue/usetoast'
const toast = useToast()
toast.add({ severity: 'success', summary: 'OK' })

// ✅ DEPOIS - Funciona em MFEs
import { useNotification } from '../composables/useNotification'
const { notify } = useNotification()
notify({ severity: 'success', summary: 'OK', detail: 'Sucesso!' })
```

**Padrão aplicável para:**
- Toast/Notificações
- Confirmação de diálogos
- Qualquer serviço que dependa de providers

---

### Solução 8: Simplificar Bootstrap dos MFEs

**Problema:** `defineComponent` + `h()` causando perda da função de render

**Solução:**
Exportar componente Vue diretamente:

```typescript
// ❌ ANTES - Causava "missing template or render function"
import { defineComponent, h } from 'vue'
import AccountsListView from './views/AccountsListView.vue'

export default defineComponent({
  name: 'AccountsModule',
  setup() {
    return () => h(AccountsListView)
  }
})

// ✅ DEPOIS - Funciona perfeitamente
import AccountsListView from './views/AccountsListView.vue'

export default AccountsListView
```

**No MfeContainer.vue do shell:**
```typescript
// ✅ Uso direto, sem defineAsyncComponent
const module = await import('mfeAccounts/AccountsModule')
mfeComponent.value = module.default
```

---

### Solução 9: Criar `index.html` e `main.ts` nos MFEs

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
  <title>MFE Accounts</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

**src/main.ts:**
```typescript
// Este arquivo é apenas para permitir o build do Vite
// O MFE é exposto via Module Federation através do bootstrap.ts
console.log('MFE Accounts - Standalone mode')
```

**Observação:** Esses arquivos **não são usados** quando o MFE é carregado via Module Federation, apenas permitem que o build seja concluído.

---

### Solução 10: Remover `vue-tsc` do Script de Build

**Problema:** Verificação de tipos falhando e impedindo build

**Solução:**
Ajustar `package.json`:

```json
{
  "scripts": {
    "dev": "vite --port 3001",
    "build": "vite build",  // ✅ Removido vue-tsc &&
    "preview": "vite preview --port 3001"
  }
}
```

**Trade-off:** Perde verificação de tipos durante build, mas pode fazer separadamente:
```bash
npx vue-tsc --noEmit  # Verificar tipos manualmente
```

---

## 📚 Boas Práticas e Recomendações

### 1. **Estrutura de Projeto**

```
micro-frontends/
├── shell/                    # Aplicação Host
│   ├── src/
│   │   ├── main.ts          # PrimeVue configurado aqui
│   │   ├── router/
│   │   └── views/
│   │       └── MfeContainer.vue
│   ├── vite.config.ts       # Define remotes
│   └── package.json
├── mfe-accounts/             # Micro-Frontend 1
│   ├── src/
│   │   ├── bootstrap.ts     # Exporta componente
│   │   ├── composables/
│   │   │   └── useNotification.ts
│   │   └── views/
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
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'shell',
      remotes: {
        // ✅ Usar /assets/ no caminho
        mfeAccounts: 'http://localhost:3001/assets/remoteEntry.js',
        mfeTransactions: 'http://localhost:3002/assets/remoteEntry.js',
        mfeReports: 'http://localhost:3003/assets/remoteEntry.js'
      },
      shared: {
        vue: {
          singleton: true,           // ✅ Uma única instância
          requiredVersion: '^3.4.0'  // ✅ Especificar versão
        },
        'vue-router': {
          singleton: true,
          requiredVersion: '^4.2.5'
        },
        pinia: {
          singleton: true,
          requiredVersion: '^2.1.7'
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2'
        }
        // ❌ NÃO incluir primevue aqui
      }
    })
  ],
  server: {
    port: 3000,
    cors: true
  }
})
```

#### MFEs (Remotes)
```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'mfeAccounts',
      filename: 'remoteEntry.js',  // ✅ Nome do arquivo gerado
      exposes: {
        './AccountsModule': './src/bootstrap.ts'  // ✅ Caminho para export
      },
      shared: {
        // ✅ Mesmas dependências e versões do shell
        vue: {
          singleton: true,
          requiredVersion: '^3.4.0'
        },
        'vue-router': {
          singleton: true,
          requiredVersion: '^4.2.5'
        },
        pinia: {
          singleton: true,
          requiredVersion: '^2.1.7'
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2'
        }
      }
    })
  ],
  server: {
    port: 3001,
    cors: true
  },
  preview: {
    port: 3001,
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
- Vue (core framework)
- Vue Router (se todos MFEs usam roteamento)
- Pinia (se todos compartilham estado)
- Axios ou fetch client
- Bibliotecas utilitárias pequenas (lodash, date-fns)

❌ **NÃO incluir no shared:**
- PrimeVue ou outras bibliotecas UI complexas
- Bibliotecas com exports complexos
- Dependências específicas de um único MFE
- Bibliotecas que usam providers/plugins Vue

#### Versionamento
```json
{
  "dependencies": {
    "vue": "^3.4.0",           // ✅ Mesma versão em todos
    "vue-router": "^4.2.5",    // ✅ Mesma versão em todos
    "pinia": "^2.1.7",         // ✅ Mesma versão em todos
    "primevue": "^3.48.0"      // ⚠️ Pode variar entre MFEs
  }
}
```

---

### 4. **Fluxo de Desenvolvimento**

#### Desenvolvimento Local

**Opção A: Build + Preview (Recomendado para Module Federation)**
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
- Após mudanças em `bootstrap.ts`
- Após mudanças em `vite.config.ts`
- Após adicionar/remover dependências
- Após mudanças em componentes exportados

**Opção B: Dev Mode Puro (Não funciona bem com Module Federation)**
❌ Não recomendado - `remoteEntry.js` não é gerado

---

### 5. **Padrão de Bootstrap**

#### Estrutura Recomendada

**bootstrap.ts:**
```typescript
// ✅ Simples e direto
import MyMainComponent from './views/MyMainComponent.vue'

export default MyMainComponent
```

**MyMainComponent.vue:**
```vue
<template>
  <div class="mfe-container">
    <!-- Conteúdo do MFE -->
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useNotification } from '../composables/useNotification'

const { notify } = useNotification()

onMounted(() => {
  console.log('✅ MFE carregado com sucesso')
})
</script>
```

---

### 6. **Tratamento de Providers e Injeção de Dependências**

#### Problema
MFEs carregados via Module Federation não herdam automaticamente providers do shell.

#### Soluções

**A) Composables com Fallback (Recomendado)**
```typescript
// Funciona com ou sem provider
export function useNotification() {
  const instance = getCurrentInstance()
  const toast = instance?.appContext.config.globalProperties.$toast
  
  if (toast) {
    return { notify: (opts) => toast.add(opts) }
  } else {
    return { notify: (opts) => console.log(opts) }
  }
}
```

**B) Props do Shell para MFE**
```typescript
// Shell passa serviços via props
<component 
  :is="mfeComponent" 
  :toast-service="toastService"
  :router="router"
/>
```

**C) Event Bus Global**
```typescript
// Shell e MFEs compartilham event bus via shared
// Configurar no shell
app.provide('eventBus', eventBus)

// MFE injeta
const eventBus = inject('eventBus')
```

---

### 7. **Roteamento**

#### No Shell
```typescript
// router/index.ts
const routes = [
  {
    path: '/accounts',
    component: () => import('../views/MfeContainer.vue'),
    meta: { mfe: 'mfeAccounts' }  // ✅ Identifica qual MFE carregar
  },
  {
    path: '/transactions',
    component: () => import('../views/MfeContainer.vue'),
    meta: { mfe: 'mfeTransactions' }
  }
]
```

#### MfeContainer.vue
```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const mfeComponent = ref(null)

onMounted(async () => {
  const mfeName = route.meta.mfe as string
  
  // Carrega MFE dinamicamente
  if (mfeName === 'mfeAccounts') {
    const module = await import('mfeAccounts/AccountsModule')
    mfeComponent.value = module.default
  }
  // ... outros MFEs
})
</script>

<template>
  <Suspense>
    <component :is="mfeComponent" />
  </Suspense>
</template>
```

---

### 8. **Debugging e Troubleshooting**

#### Checklist de Diagnóstico

**1. Verificar se MFEs estão rodando:**
```bash
netstat -ano | findstr ":3001 :3002 :3003"
```

**2. Testar remoteEntry.js diretamente:**
```
http://localhost:3001/assets/remoteEntry.js
```
Deve retornar código JavaScript, não 404.

**3. Verificar console do navegador:**
```javascript
// Deve aparecer:
"🔄 Loading MFE: mfeAccounts"
"✅ MFE loaded: mfeAccounts"

// Se aparecer:
"❌ Error loading MFE" 
// Verificar rede e CORS
```

**4. Verificar estrutura do dist:**
```bash
cd mfe-accounts
ls dist/
ls dist/assets/
# Deve conter remoteEntry.js
```

**5. Limpar cache:**
```bash
# Limpar cache do Vite
rm -rf .vite

# Limpar node_modules e reinstalar (se necessário)
rm -rf node_modules package-lock.json
npm install
```

---

### 9. **Testes**

#### Testar MFE Standalone
Cada MFE pode ser testado independentemente:
```bash
cd mfe-accounts
npm run build
npm run preview
# Acessar http://localhost:3001
```

#### Testar Integração
```bash
# 1. Iniciar todos os MFEs
npm run preview  # em cada MFE

# 2. Iniciar shell
cd shell
npm run dev

# 3. Acessar http://localhost:3000
# 4. Navegar entre MFEs via menu
```

---

### 10. **Performance**

#### Code Splitting
```typescript
// Carregar MFEs sob demanda
const loadMfe = async (mfeName: string) => {
  if (mfeName === 'mfeAccounts') {
    return import('mfeAccounts/AccountsModule')
  }
  // Apenas carrega quando necessário
}
```

#### Lazy Loading de Rotas
```typescript
// Não carregar todos os MFEs no início
routes: [
  {
    path: '/accounts',
    component: () => import('../views/MfeContainer.vue'),
    // MFE carregado apenas quando rota é acessada
  }
]
```

#### Otimização de Build
```typescript
build: {
  target: 'esnext',
  minify: 'terser',          // Produção
  cssCodeSplit: false,       // CSS único
  rollupOptions: {
    output: {
      manualChunks: {
        'vendor': ['vue', 'vue-router', 'pinia']
      }
    }
  }
}
```

---

## ✅ Checklist de Implementação

### Configuração Inicial

- [ ] Criar estrutura de pastas (shell + MFEs)
- [ ] Instalar dependências em todos os projetos
  ```bash
  npm install vue vue-router pinia axios primevue
  npm install -D vite @vitejs/plugin-vue @originjs/vite-plugin-federation
  ```
- [ ] Configurar `vite.config.ts` em cada projeto
- [ ] Criar `index.html` e `main.ts` em cada MFE
- [ ] Criar `bootstrap.ts` em cada MFE

### Configuração de Module Federation

- [ ] Definir `name` único para cada MFE
- [ ] Configurar `exposes` nos MFEs
- [ ] Configurar `remotes` no shell
- [ ] Garantir `shared` idêntico em todos (exceto PrimeVue)
- [ ] Versões de dependências sincronizadas

### Configuração de Rede

- [ ] Portas diferentes para cada aplicação
- [ ] CORS configurado em `server` e `preview`
- [ ] URLs dos remotes apontando para `/assets/remoteEntry.js`
- [ ] Usar `localhost` consistentemente

### Componentes e Código

- [ ] Bootstrap exportando componente Vue diretamente
- [ ] Criar `useNotification` em cada MFE
- [ ] Substituir `useToast` por `useNotification`
- [ ] Remover uso de outros providers problemáticos
- [ ] Testar componentes isoladamente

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
- [ ] Estado compartilhado via Pinia funciona
- [ ] Notificações funcionam em todos os MFEs
- [ ] Rotas do Vue Router funcionam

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
# Build e preview dos MFEs (4 terminais)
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

### 1. Module Federation é Complexo
- Requer entendimento profundo de bundling e module resolution
- Nem todas as bibliotecas são compatíveis
- Debugging é mais difícil que monolito

### 2. @originjs/vite-plugin-federation tem Limitações
- Não funciona bem em modo dev
- Requer build para gerar `remoteEntry.js`
- Documentação limitada comparada ao Webpack Module Federation

### 3. Vue Providers Não Propagam Automaticamente
- Cada MFE é um contexto isolado
- Necessário criar abstrações (composables) com fallbacks
- Event bus pode ser alternativa para comunicação

### 4. PrimeVue e Module Federation Não se Dão Bem
- Estrutura de exports complexa causa problemas
- Melhor cada MFE ter sua própria cópia
- Aumenta bundle size mas evita erros

### 5. Consistência é Fundamental
- Versões de dependências devem ser idênticas
- Configurações de `shared` devem ser espelhadas
- Usar sempre mesma convenção (localhost vs IPs)

---

## 🚀 Próximos Passos e Melhorias

### Curto Prazo
- [ ] Implementar error boundaries para MFEs
- [ ] Adicionar loading states globais
- [ ] Configurar pre-fetch de MFEs
- [ ] Implementar retry logic para falhas de carregamento

### Médio Prazo
- [ ] Configurar CI/CD para deploy independente de MFEs
- [ ] Implementar versionamento de MFEs
- [ ] Criar sistema de feature flags
- [ ] Adicionar monitoring e analytics

### Longo Prazo
- [ ] Migrar para Webpack 5 Module Federation (mais maduro)
- [ ] Implementar micro-frontends em runtime dinâmico
- [ ] Criar registry de MFEs
- [ ] Implementar A/B testing entre versões de MFEs

---

## 📚 Referências

- [Module Federation Documentation](https://webpack.js.org/concepts/module-federation/)
- [@originjs/vite-plugin-federation](https://github.com/originjs/vite-plugin-federation)
- [Vue 3 Documentation](https://vuejs.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Micro-Frontends Pattern](https://martinfowler.com/articles/micro-frontends.html)

---

## 👥 Contribuições

Este documento reflete a experiência real de implementação e troubleshooting de micro-frontends com Vue 3 e Module Federation. Contribuições e melhorias são bem-vindas!

**Data da última atualização:** 06/12/2025

---

**Conclusão:** A implementação de micro-frontends com Vue 3 e Module Federation via Vite é viável, mas apresenta desafios significativos. O sucesso depende de:

1. Entendimento profundo do Module Federation
2. Configuração meticulosa de todas as partes
3. Criação de abstrações para incompatibilidades (composables)
4. Uso de build + preview ao invés de dev mode
5. Consistência absoluta em versões e configurações

Com as soluções e boas práticas documentadas aqui, é possível criar uma arquitetura de micro-frontends robusta e funcional.
