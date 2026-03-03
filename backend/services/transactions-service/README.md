# Transactions Service

## Descrição
Microserviço responsável pelo processamento de transações financeiras (débitos e créditos) utilizando Event Sourcing.

## Funcionalidades
- Processamento de créditos
- Processamento de débitos
- Validação de saldo
- Event Sourcing completo de todas as transações
- Snapshots para otimização de performance
- Histórico completo de transações

## Tecnologias
- .NET 8
- Entity Framework Core
- SQL Server
- Swagger/OpenAPI
- Event Sourcing Pattern

## Event Sourcing
Este serviço implementa Event Sourcing completo:
- Todas as transações são armazenadas como eventos imutáveis
- Snapshots são criados para otimizar consultas de saldo
- O estado atual pode ser reconstruído a partir do histórico de eventos

## Endpoints

### POST /api/transactions/credit
Processa um crédito na conta.

**Request Body:**
```json
{
  "accountId": "guid-da-conta",
  "amount": 100.50,
  "description": "Depósito"
}
```

### POST /api/transactions/debit
Processa um débito na conta.

**Request Body:**
```json
{
  "accountId": "guid-da-conta",
  "amount": 50.00,
  "description": "Saque"
}
```

### GET /api/transactions/account/{accountId}
Obtém o histórico de transações de uma conta.

### GET /api/transactions/{transactionId}
Obtém uma transação específica.

## Como Executar

```powershell
cd backend/services/transactions-service
dotnet restore
dotnet run
```

Acesse: http://localhost:5002/swagger

## Porta
5002

## Event Store
Todas as transações são armazenadas na tabela `EventStore_Transactions` com versionamento automático.

## Snapshots
Para otimizar consultas de saldo, snapshots são mantidos na tabela `TransactionSnapshots`.
