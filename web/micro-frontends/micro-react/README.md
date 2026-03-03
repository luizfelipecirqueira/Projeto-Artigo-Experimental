# Micro-Frontends Architecture - React

Esta pasta contém a implementação de **Micro-Frontends** usando React 18, seguindo os princípios de arquitetura distribuída e independência de deployment.

## 📐 Arquitetura

```
micro-react/
├── shell/                    # Container Application (Host)
│   ├── src/
│   │   ├── main.tsx         # Bootstrap do Shell
│   │   ├── App.tsx          # Layout principal
│   │   ├── contexts/        # Context API compartilhado
│   │   └── components/      # Componentes globais
│   └── package.json
│
├── mfe-accounts/            # Micro-Frontend de Contas
│   ├── src/
│   │   └── AccountsModule.tsx
│   └── package.json
│
├── mfe-transactions/        # Micro-Frontend de Transações
│   ├── src/
│   │   └── TransactionsModule.tsx
│   └── package.json
│
└── mfe-reports/             # Micro-Frontend de Relatórios
    ├── src/
    │   └── ReportsModule.tsx
    └── package.json
```

## 🎯 Conceitos Aplicados

### **1. Shell Application (Container)**
- Aplicação host React que orquestra os micro-frontends
- Context API para autenticação compartilhada
- React Router para roteamento global
- Event Bus (mitt) para comunicação entre MFEs

### **2. Micro-Frontends Independentes**
- **mfe-accounts** (porta 4001): Gestão de contas e usuários
- **mfe-transactions** (porta 4002): Processamento de transações
- **mfe-reports** (porta 4003): Relatórios e analytics

### **3. Module Federation (Vite)**
- Compartilhamento de dependências (React, PrimeReact)
- Carregamento assíncrono de módulos remotos
- Build e deploy independentes

## 🚀 Como Executar

### **1. Instalar dependências:**
```bash
cd shell && npm install
cd ../mfe-accounts && npm install
cd ../mfe-transactions && npm install
cd ../mfe-reports && npm install
```

### **2. Executar todos os micro-frontends:**

**Terminal 1 - Shell:**
```bash
cd shell
npm run dev
# Roda em http://localhost:4000
```

**Terminal 2 - Accounts MFE:**
```bash
cd mfe-accounts
npm run dev
# Roda em http://localhost:4001
```

**Terminal 3 - Transactions MFE:**
```bash
cd mfe-transactions
npm run dev
# Roda em http://localhost:4002
```

**Terminal 4 - Reports MFE:**
```bash
cd mfe-reports
npm run dev
# Roda em http://localhost:4003
```

### **3. Acessar:**
- Shell: http://localhost:4000

## 🔧 Diferenças Vue vs React

| Aspecto | **Vue (3000-3003)** | **React (4000-4003)** |
|---------|---------------------|----------------------|
| **Estado Global** | Pinia | Context API |
| **Routing** | Vue Router | React Router |
| **UI Library** | PrimeVue | PrimeReact |
| **Reatividade** | Composition API (ref, reactive) | Hooks (useState, useEffect) |
| **Componentes** | SFC (.vue) | TSX (.tsx) |
| **Build Tool** | Vite + @vitejs/plugin-vue | Vite + @vitejs/plugin-react |

## 📦 Benefícios da Arquitetura

- ✅ **Deploy Independente**: Cada MFE pode ser deployado separadamente
- ✅ **Escalabilidade**: Times diferentes trabalham em MFEs diferentes
- ✅ **Isolamento**: Erros em um MFE não afetam outros
- ✅ **Performance**: Lazy loading de módulos
- ✅ **Tecnologia**: Possibilidade de usar versões diferentes (Vue + React juntos!)

## 🔐 Autenticação Compartilhada

O Shell gerencia autenticação via Context API:

```typescript
// Shell: AuthContext.tsx
const { user, token, login, logout } = useAuth()

// MFEs: Acessam via localStorage
const user = JSON.parse(localStorage.getItem('user'))
const token = localStorage.getItem('token')
```

## 🌐 Comunicação Entre MFEs

### **1. Event Bus (mitt):**
```typescript
// Publicar evento
eventBus.emit('transaction-created', { id: '123' })

// Escutar evento
eventBus.on('transaction-created', (data) => {
  console.log('Nova transação:', data)
})
```

### **2. Shared Context:**
```typescript
// Context API compartilhado no Shell
<AuthProvider>
  <EventBusProvider>
    <App />
  </EventBusProvider>
</AuthProvider>
```

## 🚀 Próximos Passos

- [ ] Implementar CI/CD por MFE
- [ ] Configurar shared components library
- [ ] Adicionar testes E2E entre MFEs
- [ ] Implementar feature flags por MFE

---

**Desenvolvido com React 18 + TypeScript + Module Federation** ⚛️
