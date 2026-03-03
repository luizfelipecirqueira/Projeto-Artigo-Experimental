# Arquitetura Técnica Detalhada

## Visão Geral da Arquitetura

Este projeto implementa um sistema de gerenciamento financeiro usando três pilares arquiteturais principais:

1. **Event-Driven Architecture (EDA)**
2. **CQRS (Command Query Responsibility Segregation)**
3. **Event Sourcing**

## Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│                    (Swagger UI / Frontend)                       │
└─────────────────────────────────────────────────────────────────┘
                                 │
                ┌────────────────┼────────────────┐
                │                │                │
                ▼                ▼                ▼
┌───────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  Accounts Service │  │ Transactions     │  │  Balance Query   │
│   (Port 5001)     │  │   Service        │  │    Service       │
│                   │  │  (Port 5002)     │  │  (Port 5003)     │
│  ┌─────────────┐  │  │  ┌────────────┐  │  │  ┌────────────┐  │
│  │ Commands    │  │  │  │ Commands   │  │  │  │  Queries   │  │
│  │ - Register  │  │  │  │ - Credit   │  │  │  │ - Balance  │  │
│  │ - Login     │  │  │  │ - Debit    │  │  │  │ - History  │  │
│  │ - Create    │  │  │  └────────────┘  │  │  └────────────┘  │
│  │   Account   │  │  │                  │  │                  │
│  └─────────────┘  │  │  Event Sourcing  │  │  Event Handlers  │
│                   │  │  ┌────────────┐  │  │  ┌────────────┐  │
│  Event Store      │  │  │ EventStore │  │  │  │ Projections│  │
│  ┌─────────────┐  │  │  │ Snapshots  │  │  │  │ History    │  │
│  │ Events      │  │  │  └────────────┘  │  │  └────────────┘  │
│  └─────────────┘  │  │                  │  │                  │
└───────────────────┘  └──────────────────┘  └──────────────────┘
        │                       │                      ▲
        │      Events           │     Events           │
        └──────────────┐        └──────────────────────┘
                       │
                       ▼
        ┌─────────────────────────────┐
        │    Event Bus (Simulado)     │
        │  (In-Memory / RabbitMQ)     │
        └─────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        ▼                             ▼
┌──────────────┐             ┌──────────────┐
│  AccountsDB  │             │TransactionsDB│
│              │             │              │
│ - Users      │             │- EventStore  │
│ - Accounts   │             │- Snapshots   │
│ - EventStore │             │- Outbox      │
└──────────────┘             └──────────────┘
                                     
                             ┌──────────────┐
                             │BalanceQueryDB│
                             │              │
                             │- Projections │
                             │- History     │
                             │- Processed   │
                             └──────────────┘
```

## Padrões Implementados

### 1. Event-Driven Architecture (EDA)

**Conceito**: Os microserviços se comunicam através de eventos assíncronos.

**Implementação**:
- Cada ação importante gera um evento
- Eventos são publicados para outros serviços
- Acoplamento fraco entre serviços

**Eventos do Sistema**:
```
AccountsService:
  ├── UserRegisteredEvent
  └── AccountCreatedEvent

TransactionsService:
  ├── TransactionProcessedEvent
  ├── CreditProcessedEvent
  └── DebitProcessedEvent
```

**Fluxo de Eventos**:
```
1. User cria conta
   └─> AccountCreatedEvent
        └─> BalanceQueryService cria projeção

2. Transaction processa crédito
   └─> CreditProcessedEvent
        └─> BalanceQueryService atualiza projeção
```

### 2. CQRS (Command Query Responsibility Segregation)

**Conceito**: Separação entre operações de escrita (Commands) e leitura (Queries).

**Implementação**:

**Command Side** (Escrita):
```
AccountsService:
  Commands:
    - RegisterUser
    - CreateAccount
  
TransactionsService:
  Commands:
    - ProcessCredit
    - ProcessDebit
```

**Query Side** (Leitura):
```
BalanceQueryService:
  Queries:
    - GetBalance
    - GetTransactionHistory
    - GetUserBalances
```

**Benefícios**:
- ✅ Modelos otimizados independentemente
- ✅ Escalabilidade separada (read vs write)
- ✅ Performance otimizada para consultas
- ✅ Simplicidade em cada lado

### 3. Event Sourcing

**Conceito**: Armazena todas as mudanças de estado como uma sequência de eventos.

**Implementação no TransactionsService**:

```csharp
// Estado atual é reconstruído a partir de eventos
var events = await _eventStore.GetEventsAsync<TransactionEvent>(accountId);
var currentBalance = events
    .Where(e => e.EventType == "Credit")
    .Sum(e => e.Amount) 
    - events.Where(e => e.EventType == "Debit")
    .Sum(e => e.Amount);
```

**Estrutura do Event Store**:
```sql
EventStore_Transactions:
  - EventId (PK)
  - AggregateId (TransactionId)
  - AccountId
  - EventType
  - EventData (JSON)
  - Amount
  - Timestamp
  - Version
```

**Benefícios**:
- ✅ Auditoria completa
- ✅ Rastreabilidade total
- ✅ Possibilidade de replay
- ✅ Debugging facilitado
- ✅ Análise temporal

### 4. Snapshots

**Problema**: Reconstruir estado de milhões de eventos é lento.

**Solução**: Snapshots periódicos do estado atual.

```sql
TransactionSnapshots:
  - AccountId
  - CurrentBalance
  - LastEventVersion
  - SnapshotTimestamp
```

**Funcionamento**:
```
1. Carregar último snapshot
2. Aplicar apenas eventos após o snapshot
3. Criar novo snapshot a cada N eventos
```

### 5. Outbox Pattern

**Problema**: Garantir que eventos sejam publicados mesmo em falhas.

**Solução**: Tabela de outbox transacional.

```sql
OutboxEvents:
  - OutboxId
  - EventType
  - EventData
  - IsProcessed
  - RetryCount
```

**Fluxo**:
```
1. Salvar evento no EventStore + Outbox (mesma transação)
2. Background worker processa outbox
3. Publica eventos não processados
4. Marca como processado
```

### 6. Idempotência

**Problema**: Eventos duplicados podem corromper dados.

**Solução**: Tabela de eventos processados.

```sql
ProcessedEvents:
  - EventId (PK)
  - EventType
  - ProcessedAt
```

**Verificação**:
```csharp
if (await _context.ProcessedEvents.AnyAsync(e => e.EventId == @event.EventId))
{
    return; // Já processado
}
```

## Fluxo de Dados Completo

### Cenário: Processar um Crédito

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. Cliente chama POST /api/transactions/credit                  │
└─────────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. TransactionsService - TransactionsController                  │
│    - Valida amount > 0                                           │
│    - Gera TransactionId                                          │
│    - Cria CreditProcessedEvent                                   │
└─────────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Event Store (TransactionsService)                             │
│    - Salva evento com versão                                     │
│    - Armazena JSON completo do evento                            │
│    - Garante unicidade (AggregateId + Version)                   │
└─────────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Event Publisher                                               │
│    - Publica CreditProcessedEvent                                │
│    - (Simulado: Log / Real: RabbitMQ)                           │
└─────────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. Snapshot Update (TransactionsService)                         │
│    - Atualiza TransactionSnapshots                               │
│    - CurrentBalance += Amount                                    │
└─────────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. BalanceQueryService - EventHandler                            │
│    - Verifica idempotência (ProcessedEvents)                     │
│    - Atualiza BalanceProjection                                  │
│    - Adiciona em TransactionHistory                              │
│    - Marca evento como processado                                │
└─────────────────────────────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│ 7. Cliente pode consultar GET /api/balance/{accountId}          │
│    - Retorna saldo atualizado                                    │
└─────────────────────────────────────────────────────────────────┘
```

## Modelo de Dados

### AccountsDB

```
Users (1) ──────< (N) Accounts
  │
  └─ EventStore_Accounts
```

### TransactionsDB

```
EventStore_Transactions (Event Sourcing principal)
  │
  ├─ Indexed by: AggregateId, AccountId, Timestamp
  │
TransactionSnapshots (Performance)
  │
  └─ Unique by: AccountId
```

### BalanceQueryDB

```
BalanceProjections (1) ──────< (N) TransactionHistory
         │
         └─ Optimized for queries
         
ProcessedEvents (Idempotency)
```

## Decisões Técnicas

### Por que Event Sourcing no Transactions Service?

1. **Auditoria**: Regulamentação financeira exige histórico completo
2. **Rastreabilidade**: Cada centavo pode ser rastreado
3. **Debugging**: Replay de eventos para análise
4. **Compliance**: Imutabilidade dos registros

### Por que CQRS?

1. **Performance**: Queries otimizadas separadamente
2. **Escalabilidade**: Read replicas independentes
3. **Simplicidade**: Modelos especializados
4. **Flexibilidade**: Múltiplas projeções possíveis

### Por que Microserviços?

1. **Escalabilidade**: Cada serviço escala independentemente
2. **Deploy**: Alterações isoladas
3. **Tecnologia**: Liberdade tecnológica por serviço
4. **Resiliência**: Falhas isoladas

## Evolução Futura

### Message Broker (RabbitMQ / Azure Service Bus)

```csharp
// Substituir InMemoryEventPublisher
public class RabbitMQEventPublisher : IEventPublisher
{
    public async Task PublishAsync<T>(T @event)
    {
        await _channel.BasicPublishAsync(
            exchange: "events",
            routingKey: typeof(T).Name,
            body: JsonSerializer.SerializeToUtf8Bytes(@event)
        );
    }
}
```

### API Gateway

```
Client
  │
  ▼
API Gateway (YARP / Ocelot)
  │
  ├─> Accounts Service
  ├─> Transactions Service
  └─> Balance Query Service
```

### Containerização

```yaml
version: '3.8'
services:
  accounts-service:
    build: ./services/accounts-service
    ports:
      - "5001:80"
  
  transactions-service:
    build: ./services/transactions-service
    ports:
      - "5002:80"
  
  balance-query-service:
    build: ./services/balance-query-service
    ports:
      - "5003:80"
  
  rabbitmq:
    image: rabbitmq:3-management
    ports:
      - "5672:5672"
      - "15672:15672"
  
  sqlserver:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      SA_PASSWORD: "YourStrong@Passw0rd"
      ACCEPT_EULA: "Y"
```

## Performance Considerations

### Indexação
- Todos os campos de busca têm índices
- Índices compostos para queries comuns
- Particionamento por data (future)

### Caching
- Redis para projeções frequentes
- Cache de saldos
- Invalidação baseada em eventos

### Paginação
- Todas as listas são paginadas
- Headers com metadados de paginação
- Limites de pageSize

## Segurança

### Implementações Futuras
- JWT Authentication
- Role-based Authorization
- Rate Limiting
- API Keys para serviços
- Encryption at rest
- TLS/SSL em produção

## Monitoramento

### Logs Estruturados
```csharp
_logger.LogInformation(
    "Transaction processed: {TransactionId} Account: {AccountId} Amount: {Amount}",
    transactionId, accountId, amount
);
```

### Métricas
- Eventos processados/segundo
- Latência de processamento
- Tamanho do Event Store
- Taxa de erro

### Health Checks
```csharp
builder.Services.AddHealthChecks()
    .AddSqlServer(connectionString)
    .AddRabbitMQ(rabbitConnection);
```

## Referências

- **Event Sourcing**: Martin Fowler - https://martinfowler.com/eaaDev/EventSourcing.html
- **CQRS**: Greg Young - CQRS Documents
- **Microservices**: Chris Richardson - Microservices.io
- **Domain-Driven Design**: Eric Evans
