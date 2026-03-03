# Micro-Frontends Architecture - Vue.js

Esta pasta contém a implementação de **Micro-Frontends** usando Vue.js 3, seguindo os princípios de arquitetura distribuída e independência de deployment.

## 📐 Arquitetura

```
micro-frontends/
└── micro-vue/                # Implementação em Vue.js
    ├── shell/                # Container Application (Host)
    │   ├── src/
    │   │   ├── main.ts      # Bootstrap do Shell
    │   │   ├── App.vue      # Layout principal
    │   │   └── router/      # Roteamento global
    │   └── package.json
    │
    ├── mfe-accounts/        # Micro-Frontend de Contas
    │   ├── src/
    │   │   ├── bootstrap.ts # Entry point isolado
    │   │   └── views/       # Telas de contas
    │   └── package.json
    │
    ├── mfe-transactions/    # Micro-Frontend de Transações
    │   ├── src/
    │   │   ├── bootstrap.ts
    │   │   └── views/
    │   └── package.json
    │
    └── mfe-reports/         # Micro-Frontend de Relatórios
        ├── src/
        │   ├── bootstrap.ts
        │   └── views/
        └── package.json
```

## 🎯 Conceitos Aplicados

### **1. Shell Application (Container)**
- Aplicação host que orquestra os micro-frontends
- Gerencia roteamento global e autenticação
- Carrega micro-frontends dinamicamente

### **2. Micro-Frontends Independentes**
- **mfe-accounts**: Gestão de contas e usuários
- **mfe-transactions**: Processamento de transações
- **mfe-reports**: Relatórios e analytics

### **3. Module Federation (Webpack 5)**
- Compartilhamento de dependências (Vue, PrimeVue, Pinia)
- Carregamento assíncrono de módulos remotos
- Build e deploy independentes

## 🚀 Como Funciona

### **Fluxo de Carregamento:**

1. **Shell Application** inicia na porta 3000
2. Carrega layout, navbar e autenticação
3. Ao navegar para `/accounts`, carrega **mfe-accounts** (porta 3001)
4. Ao navegar para `/transactions`, carrega **mfe-transactions** (porta 3002)
5. Ao navegar para `/reports`, carrega **mfe-reports** (porta 3003)

### **Comunicação:**

```javascript
// Via Event Bus
eventBus.emit('account-created', { accountId: '123' })
eventBus.on('account-created', (data) => { ... })

// Via Shared State (Pinia)
const authStore = useAuthStore() // Compartilhado entre MFEs
```

## 📦 Instalação

### **1. Instalar todas as dependências:**
```bash
cd micro-vue/shell && npm install
cd ../mfe-accounts && npm install
cd ../mfe-transactions && npm install
cd ../mfe-reports && npm install
```

### **2. Executar todos os micro-frontends:**

**Terminal 1 - Shell:**
```bash
cd micro-vue/shell
npm run dev
```

**Terminal 2 - Accounts MFE:**
```bash
cd micro-vue/mfe-accounts
npm run dev
```

**Terminal 3 - Transactions MFE:**
```bash
cd micro-vue/mfe-transactions
npm run dev
```

**Terminal 4 - Reports MFE:**
```bash
cd micro-vue/mfe-reports
npm run dev
```

### **3. Acessar:**
- Shell: http://localhost:3000
- Accounts MFE: http://localhost:3001 (standalone)
- Transactions MFE: http://localhost:3002 (standalone)
- Reports MFE: http://localhost:3003 (standalone)

## 🔧 Configuração do Module Federation

### **Shell (webpack.config.js):**
```javascript
new ModuleFederationPlugin({
  name: 'shell',
  remotes: {
    mfe_accounts: 'mfe_accounts@http://localhost:3001/remoteEntry.js',
    mfe_transactions: 'mfe_transactions@http://localhost:3002/remoteEntry.js',
    mfe_reports: 'mfe_reports@http://localhost:3003/remoteEntry.js'
  },
  shared: {
    vue: { singleton: true },
    'vue-router': { singleton: true },
    pinia: { singleton: true }
  }
})
```

### **Micro-Frontend (webpack.config.js):**
```javascript
new ModuleFederationPlugin({
  name: 'mfe_accounts',
  filename: 'remoteEntry.js',
  exposes: {
    './AccountsModule': './src/bootstrap.ts'
  },
  shared: {
    vue: { singleton: true },
    'vue-router': { singleton: true },
    pinia: { singleton: true }
  }
})
```

## 🎨 Benefícios da Arquitetura

### **1. Independência de Deploy**
- Cada micro-frontend pode ser deployado separadamente
- Atualizações não afetam outros módulos
- Rollback independente

### **2. Escalabilidade de Equipes**
- Time de Accounts trabalha em mfe-accounts
- Time de Transactions trabalha em mfe-transactions
- Times não bloqueiam uns aos outros

### **3. Isolamento Técnico**
- Cada MFE pode usar versões diferentes de libs
- Erros isolados não quebram toda aplicação
- Testes independentes

### **4. Performance**
- Lazy loading de módulos
- Carrega apenas o necessário
- Cache agressivo por módulo

## 📊 Comparação com Monolito

| Aspecto | **Monolito** | **Micro-Frontends** |
|---------|-------------|---------------------|
| **Deploy** | Tudo junto | Independente por módulo |
| **Build Time** | ~2-5 min | ~30s-1min por MFE |
| **Equipes** | 1 grande time | Múltiplos times pequenos |
| **Isolamento** | Baixo | Alto |
| **Complexidade** | Baixa | Média/Alta |
| **Manutenção** | Difícil em escala | Mais fácil distribuída |

## 🔐 Autenticação Compartilhada

O **Shell** gerencia autenticação e compartilha com os MFEs:

```typescript
// Shell: src/stores/auth.ts
export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(localStorage.getItem('token'))
  
  // Exportado para todos os MFEs
  return { user, token, login, logout }
})
```

```typescript
// MFE: Importa do Shell
import { useAuthStore } from 'shell/stores/auth'

const authStore = useAuthStore()
console.log(authStore.user) // Compartilhado!
```

## 🌐 Roteamento

### **Shell (Rotas Globais):**
```typescript
const routes = [
  { path: '/', redirect: '/dashboard' },
  { path: '/login', component: LoginView },
  { path: '/accounts/*', component: () => loadMFE('mfe_accounts') },
  { path: '/transactions/*', component: () => loadMFE('mfe_transactions') },
  { path: '/reports/*', component: () => loadMFE('mfe_reports') }
]
```

### **MFE (Rotas Locais):**
```typescript
// mfe-accounts/src/router.ts
const routes = [
  { path: '/accounts', component: AccountsList },
  { path: '/accounts/create', component: CreateAccount },
  { path: '/accounts/:id', component: AccountDetails }
]
```

## 🛠️ Desenvolvimento

### **Adicionar Novo Micro-Frontend:**

1. Criar pasta `mfe-nome/`
2. Configurar `webpack.config.js` com Module Federation
3. Adicionar remote no Shell
4. Expor módulo no `bootstrap.ts`
5. Criar rotas locais

### **Compartilhar Componente:**

```javascript
// mfe-shared/src/components/Button.vue
export default { ... }

// webpack.config.js (mfe-shared)
exposes: {
  './Button': './src/components/Button.vue'
}

// Usar em qualquer MFE
import Button from 'mfe_shared/Button'
```

## 🔄 Comunicação Entre MFEs

### **1. Event Bus (mitt):**
```typescript
// Publicar evento
eventBus.emit('transaction-created', { id: '123', amount: 100 })

// Escutar evento
eventBus.on('transaction-created', (data) => {
  console.log('Nova transação:', data)
})
```

### **2. Shared State (Pinia):**
```typescript
// Store compartilhada entre MFEs
const accountsStore = useAccountsStore()
accountsStore.accounts // Mesmo estado em todos os MFEs
```

### **3. URL/Query Params:**
```typescript
router.push('/transactions?accountId=123')
```

## 📈 Monitoramento

Cada MFE pode ter seu próprio monitoramento:

```typescript
// Sentry, DataDog, etc.
Sentry.init({
  dsn: 'mfe-accounts-dsn',
  environment: 'production'
})
```

## 🚀 Deploy

### **Build para Produção:**
```bash
# Shell
cd shell && npm run build

# Cada MFE
cd mfe-accounts && npm run build
cd mfe-transactions && npm run build
cd mfe-reports && npm run build
```

### **Deploy Independente:**
- Shell → CDN ou S3 (https://app.exemplo.com)
- mfe-accounts → CDN (https://accounts.exemplo.com)
- mfe-transactions → CDN (https://transactions.exemplo.com)
- mfe-reports → CDN (https://reports.exemplo.com)

### **Configuração Dinâmica:**
```javascript
// Produção: URLs reais dos MFEs
const remotes = {
  mfe_accounts: 'https://accounts.exemplo.com/remoteEntry.js',
  mfe_transactions: 'https://transactions.exemplo.com/remoteEntry.js',
  mfe_reports: 'https://reports.exemplo.com/remoteEntry.js'
}
```

## 📚 Recursos

- [Module Federation Docs](https://webpack.js.org/concepts/module-federation/)
- [Micro-Frontends Pattern](https://martinfowler.com/articles/micro-frontends.html)
- [Vue 3 + Module Federation](https://github.com/module-federation/module-federation-examples)

## 🎯 Próximos Passos

- [ ] Implementar CI/CD por MFE
- [ ] Adicionar testes E2E entre MFEs
- [ ] Configurar shared components library
- [ ] Implementar versionamento de MFEs
- [ ] Adicionar feature flags por MFE
- [ ] Implementar A/B testing distribuído

---

**Desenvolvido com Vue 3 + TypeScript + Module Federation** 🚀
