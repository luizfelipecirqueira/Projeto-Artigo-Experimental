# Balance Query Service

## Descrição
Microserviço responsável por consultas de saldo e histórico de transações. Implementa o lado de leitura (Query) do padrão CQRS.

## Funcionalidades
- Consulta de saldo atual
- Histórico de transações com paginação
- Consulta de múltiplas contas por usuário
- Processamento de eventos de outros serviços
- Projeções otimizadas para leitura
- Idempotência na recepção de eventos

## Tecnologias
- .NET 8
- Entity Framework Core
- SQL Server
- Swagger/OpenAPI
- CQRS Pattern (Read Model)

## CQRS Read Model
Este serviço mantém projeções otimizadas para consulta:
- **BalanceProjections**: Estado atual de cada conta
- **TransactionHistory**: Histórico desnormalizado de transações
- **ProcessedEvents**: Controle de idempotência

## Endpoints de Consulta

### GET /api/balance/{accountId}
Obtém o saldo atual de uma conta.

**Response:**
```json
{
  "accountId": "guid",
  "accountNumber": "1234-5678-9012-3456",
  "currentBalance": 1500.00,
  "currency": "BRL",
  "totalCredits": 2000.00,
  "totalDebits": 500.00,
  "transactionCount": 15,
  "lastUpdated": "2025-11-20T10:30:00Z"
}
```

### GET /api/balance/{accountId}/history?page=1&pageSize=50
Obtém o histórico de transações de uma conta com paginação.

### GET /api/balance/user/{userId}
Obtém todas as contas e saldos de um usuário.

## Endpoints de Eventos (Simulação)

Estes endpoints normalmente seriam substituídos por consumidores de message broker (RabbitMQ, etc):

### POST /api/balance/events/account-created
Processa evento de conta criada.

### POST /api/balance/events/credit-processed
Processa evento de crédito.

### POST /api/balance/events/debit-processed
Processa evento de débito.

## Como Executar

```powershell
cd backend/services/balance-query-service
dotnet restore
dotnet run
```

Acesse: http://localhost:5003/swagger

## Porta
5003

## Event Handlers
O serviço consome eventos de:
- **Accounts Service**: AccountCreatedEvent
- **Transactions Service**: CreditProcessedEvent, DebitProcessedEvent

## Idempotência
Todos os eventos são verificados na tabela `ProcessedEvents` para garantir processamento único.
