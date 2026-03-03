# Backend - Sistema de Gerenciamento Financeiro

## Arquitetura

Este projeto implementa um sistema de gerenciamento financeiro usando **Microserviços** com as seguintes arquiteturas e padrões:

- **Event-Driven Architecture (EDA)**: Comunicação assíncrona entre serviços através de eventos
- **CQRS (Command Query Responsibility Segregation)**: Separação entre operações de escrita e leitura
- **Event Sourcing**: Armazenamento de todas as mudanças de estado como uma sequência de eventos

## Tecnologias

- **.NET 8**: Framework principal
- **ASP.NET Core Web API**: APIs REST
- **Entity Framework Core**: ORM para acesso a dados
- **SQL Server**: Banco de dados relacional
- **Swagger/OpenAPI**: Documentação e teste das APIs
- **MassTransit/RabbitMQ**: Sistema de mensageria para eventos (opcional)

## Microserviços

### 1. **Accounts Service** (Serviço de Contas)
- **Porta**: 5001
- **Responsabilidades**:
  - Registro de novos usuários
  - Autenticação e login
  - Gerenciamento de contas de usuário
  - Criação de contas financeiras

### 2. **Transactions Service** (Serviço de Transações)
- **Porta**: 5002
- **Responsabilidades**:
  - Processamento de débitos
  - Processamento de créditos
  - Event Sourcing de todas as transações
  - Publicação de eventos de transação

### 3. **Balance Query Service** (Serviço de Consulta de Saldos)
- **Porta**: 5003
- **Responsabilidades**:
  - Consulta de saldo atual
  - Consulta de histórico de transações
  - Read Model (CQRS)
  - Atualização de projeções baseadas em eventos

## Estrutura de Pastas

```
backend/
├── services/
│   ├── accounts-service/          # Serviço de Contas
│   ├── transactions-service/      # Serviço de Transações
│   └── balance-query-service/     # Serviço de Consulta de Saldos
├── shared/                        # Biblioteca compartilhada
│   ├── Events/                    # Definições de eventos
│   ├── DTOs/                      # Data Transfer Objects
│   └── Interfaces/                # Contratos compartilhados
├── scripts/                       # Scripts SQL
│   ├── 01_CreateDatabases.sql
│   ├── 02_AccountsService_Schema.sql
│   ├── 03_TransactionsService_Schema.sql
│   └── 04_BalanceQueryService_Schema.sql
└── README.md
```

## Event Sourcing

O Event Sourcing é implementado principalmente no **Transactions Service**, onde:
- Todas as transações são armazenadas como eventos imutáveis
- O estado atual é reconstruído a partir do histórico de eventos
- Eventos são publicados para outros serviços consumirem

## CQRS

- **Command Side** (Escrita): 
  - Accounts Service: Criação de usuários e contas
  - Transactions Service: Processamento de transações
  
- **Query Side** (Leitura):
  - Balance Query Service: Consultas otimizadas de saldo

## Comunicação entre Serviços

### Eventos Publicados

**Accounts Service**:
- `AccountCreated`: Quando uma nova conta é criada
- `UserRegistered`: Quando um novo usuário é registrado

**Transactions Service**:
- `TransactionProcessed`: Quando uma transação é processada
- `DebitProcessed`: Quando um débito é realizado
- `CreditProcessed`: Quando um crédito é realizado

**Balance Query Service**:
- Consome eventos dos outros serviços
- Atualiza projeções de saldo

## Como Executar

### Pré-requisitos

- .NET 8 SDK
- SQL Server (local ou container Docker)
- Visual Studio 2022 ou VS Code

### 1. Configurar Banco de Dados

Execute os scripts SQL na pasta `scripts/` na ordem:

```bash
# No SQL Server Management Studio ou Azure Data Studio
# Execute cada script na ordem numérica
```

### 2. Configurar Connection Strings

Atualize os arquivos `appsettings.json` de cada serviço com suas connection strings:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=AccountsDB;Trusted_Connection=true;TrustServerCertificate=true;"
  }
}
```

### 3. Executar Microserviços

#### Opção 1: Visual Studio
- Abra cada solução individualmente
- Configure Multiple Startup Projects
- Execute (F5)

#### Opção 2: Linha de Comando

```powershell
# Terminal 1 - Accounts Service
cd backend/services/accounts-service
dotnet run

# Terminal 2 - Transactions Service
cd backend/services/transactions-service
dotnet run

# Terminal 3 - Balance Query Service
cd backend/services/balance-query-service
dotnet run
```

### 4. Acessar Swagger UI

Após executar os serviços, acesse:

- **Accounts Service**: http://localhost:5001/swagger
- **Transactions Service**: http://localhost:5002/swagger
- **Balance Query Service**: http://localhost:5003/swagger

## Testando com Swagger

### Fluxo de Teste Completo

1. **Criar Usuário** (Accounts Service)
   - POST `/api/accounts/register`
   
2. **Fazer Login** (Accounts Service)
   - POST `/api/accounts/login`
   
3. **Criar Conta Financeira** (Accounts Service)
   - POST `/api/accounts`
   
4. **Processar Crédito** (Transactions Service)
   - POST `/api/transactions/credit`
   
5. **Processar Débito** (Transactions Service)
   - POST `/api/transactions/debit`
   
6. **Consultar Saldo** (Balance Query Service)
   - GET `/api/balance/{accountId}`
   
7. **Consultar Histórico** (Balance Query Service)
   - GET `/api/balance/{accountId}/history`

## Banco de Dados

### Accounts Service Database
- **Tabelas**: Users, Accounts, EventStore_Accounts

### Transactions Service Database
- **Tabelas**: EventStore_Transactions (Event Sourcing)

### Balance Query Service Database
- **Tabelas**: BalanceProjections, TransactionHistory (Read Models)

## Segurança

- Autenticação JWT (implementação básica)
- Validação de dados com Data Annotations
- Tratamento de erros centralizado

## Próximos Passos (Melhorias Futuras)

- [ ] Implementar RabbitMQ/MassTransit para eventos
- [ ] Adicionar autenticação JWT completa
- [ ] Implementar Retry Policies
- [ ] Adicionar Circuit Breaker
- [ ] Implementar Health Checks
- [ ] Adicionar Logging com Serilog
- [ ] Implementar containerização com Docker
- [ ] Adicionar testes unitários e de integração
- [ ] Implementar API Gateway
- [ ] Adicionar monitoramento e observabilidade

## Licença

Este é um projeto acadêmico para fins de dissertação.
