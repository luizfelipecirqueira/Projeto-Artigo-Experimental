# Front-End Monolito - Banking System

Aplicação web monolítica desenvolvida em Vue.js 3 para integração com microserviços de banking.

## 🚀 Tecnologias

- **Vue 3** - Framework JavaScript progressivo
- **TypeScript** - Superset tipado do JavaScript
- **Vite** - Build tool e dev server
- **Vue Router** - Roteamento oficial do Vue
- **Pinia** - Gerenciamento de estado
- **PrimeVue** - Biblioteca de componentes UI
- **Axios** - Cliente HTTP

## 📋 Funcionalidades

### Autenticação
- ✅ Login de usuários
- ✅ Registro de novos usuários
- ✅ Gerenciamento de sessão com localStorage

### Gestão de Contas
- ✅ Visualizar todas as contas do usuário
- ✅ Criar novas contas bancárias
- ✅ Detalhes de contas individuais
- ✅ Dashboard com resumo

### Transações
- ✅ Processar créditos em contas
- ✅ Processar débitos em contas
- ✅ Visualizar histórico de transações
- ✅ Consultar saldo atual
- ✅ Estatísticas de créditos e débitos

## 🛠️ Instalação

```bash
# Instalar dependências
npm install

# Executar em modo de desenvolvimento
npm run dev

# Build para produção
npm run build

# Preview da build de produção
npm run preview
```

## 🌐 Configuração

O projeto está configurado para se conectar ao **Accounts Service** na porta **5001**.

Configuração do proxy no `vite.config.ts`:
```typescript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5001',
      changeOrigin: true
    }
  }
}
```

## 📁 Estrutura do Projeto

```
src/
├── assets/          # Estilos globais
├── components/      # Componentes reutilizáveis
├── router/          # Configuração de rotas
├── services/        # Serviços de API
├── stores/          # Stores Pinia (auth, accounts)
├── types/           # Definições TypeScript
├── views/           # Páginas da aplicação
├── App.vue          # Componente raiz
└── main.ts          # Entry point
```

## 🎨 Layout e UI

- **PrimeVue**: Biblioteca moderna de componentes UI
- **Design responsivo**: Funciona em desktop, tablet e mobile
- **Tema personalizado**: Gradientes roxo/azul
- **Animações suaves**: Transições entre páginas

## 🔐 Autenticação

O sistema utiliza autenticação baseada em token (JWT simulado):
- Token armazenado no localStorage
- Guard de rotas para proteção de páginas
- Redirecionamento automático

## 📝 Endpoints Integrados

### Accounts Service (http://localhost:5001/api/accounts)

- `POST /register` - Registrar novo usuário
- `POST /login` - Fazer login
- `POST /` - Criar nova conta
- `GET /{id}` - Obter conta por ID
- `GET /user/{userId}` - Listar contas do usuário

### Transactions Service (http://localhost:5002/api/transactions)

- `POST /credit` - Processar crédito
- `POST /debit` - Processar débito
- `GET /{id}` - Obter transação por ID
- `GET /account/{accountNumber}` - Listar transações de uma conta
- `GET /balance/{accountNumber}` - Obter saldo da conta

### Balance Query Service (http://localhost:5003/api/balance)

- `GET /{accountNumber}` - Consultar saldo
- `GET /` - Listar todos os saldos

## 🚦 Como Usar

1. **Inicie o Accounts Service** (backend):
   ```bash
   cd backend/services/accounts-service
   dotnet run
   ```

2. **Inicie o frontend**:
   ```bash
   cd web/front-end-monolito
   npm install
   npm run dev
   ```

3. **Acesse**: http://localhost:3000

4. **Fluxo de uso**:
   - Registre um novo usuário em `/register`
   - Faça login em `/login`
   - Acesse o dashboard em `/dashboard`
   - Crie contas em `/accounts/create`
   - Visualize contas em `/accounts`
   - Processe transações em `/transactions/new`
   - Veja histórico em `/accounts/{accountNumber}/transactions`

## 🎯 Próximos Passos

- [x] Integração com Transactions Service
- [x] Integração com Balance Query Service
- [ ] Adicionar gráficos e analytics
- [ ] Implementar filtros e busca de transações
- [ ] Adicionar paginação no histórico
- [ ] Exportar relatórios (PDF/Excel)
- [ ] Testes unitários e E2E
- [ ] PWA e notificações

## 📄 Licença

Este projeto faz parte de uma dissertação acadêmica.
