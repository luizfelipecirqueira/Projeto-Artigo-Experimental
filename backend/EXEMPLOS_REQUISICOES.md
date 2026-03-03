# Coleção de Exemplos de Requisições

Este arquivo contém exemplos práticos de requisições para testar todos os endpoints do sistema.

## 🔧 Variáveis de Ambiente

```
ACCOUNTS_URL=http://localhost:5001
TRANSACTIONS_URL=http://localhost:5002
BALANCE_URL=http://localhost:5003
```

---

## 1️⃣ ACCOUNTS SERVICE (Porta 5001)

### 1.1 Registrar Usuário

**POST** `{{ACCOUNTS_URL}}/api/accounts/register`

```json
{
  "email": "maria@exemplo.com",
  "password": "Senha@123",
  "fullName": "Maria Silva Santos"
}
```

**Resposta Esperada:**
```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "email": "maria@exemplo.com",
  "fullName": "Maria Silva Santos",
  "token": "simulated-jwt-token"
}
```

💾 **Salve o `userId` para próximas requisições!**

---

### 1.2 Fazer Login

**POST** `{{ACCOUNTS_URL}}/api/accounts/login`

```json
{
  "email": "maria@exemplo.com",
  "password": "Senha@123"
}
```

---

### 1.3 Criar Conta Financeira (Conta Corrente)

**POST** `{{ACCOUNTS_URL}}/api/accounts`

```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "accountType": "Checking",
  "currency": "BRL"
}
```

**Resposta Esperada:**
```json
{
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "accountNumber": "1234-5678-9012-3456",
  "accountType": "Checking",
  "currency": "BRL",
  "createdAt": "2025-11-20T10:00:00Z",
  "isActive": true
}
```

💾 **Salve o `accountId` e `accountNumber`!**

---

### 1.4 Criar Conta Poupança

**POST** `{{ACCOUNTS_URL}}/api/accounts`

```json
{
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "accountType": "Savings",
  "currency": "BRL"
}
```

---

### 1.5 Obter Conta por ID

**GET** `{{ACCOUNTS_URL}}/api/accounts/{accountId}`

Exemplo: `http://localhost:5001/api/accounts/a1b2c3d4-e5f6-7890-abcd-ef1234567890`

---

### 1.6 Listar Contas do Usuário

**GET** `{{ACCOUNTS_URL}}/api/accounts/user/{userId}`

Exemplo: `http://localhost:5001/api/accounts/user/f47ac10b-58cc-4372-a567-0e02b2c3d479`

---

## 2️⃣ TRANSACTIONS SERVICE (Porta 5002)

### 2.1 Processar Crédito (Depósito)

**POST** `{{TRANSACTIONS_URL}}/api/transactions/credit`

```json
{
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 1500.00,
  "description": "Depósito inicial - Salário"
}
```

**Resposta Esperada:**
```json
{
  "transactionId": "tx-111-222-333",
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 1500.00,
  "transactionType": "Credit",
  "description": "Depósito inicial - Salário",
  "timestamp": "2025-11-20T10:05:00Z"
}
```

💾 **Salve o `transactionId`!**

---

### 2.2 Processar Outro Crédito

**POST** `{{TRANSACTIONS_URL}}/api/transactions/credit`

```json
{
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 500.00,
  "description": "Transferência recebida"
}
```

---

### 2.3 Processar Débito (Saque/Pagamento)

**POST** `{{TRANSACTIONS_URL}}/api/transactions/debit`

```json
{
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 300.00,
  "description": "Pagamento de conta de luz"
}
```

---

### 2.4 Processar Outro Débito

**POST** `{{TRANSACTIONS_URL}}/api/transactions/debit`

```json
{
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 150.00,
  "description": "Saque no caixa eletrônico"
}
```

---

### 2.5 Tentar Débito com Saldo Insuficiente

**POST** `{{TRANSACTIONS_URL}}/api/transactions/debit`

```json
{
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 99999.00,
  "description": "Tentativa de saque alto"
}
```

**Resposta Esperada:** `400 Bad Request - Saldo insuficiente`

---

### 2.6 Obter Histórico de Transações da Conta

**GET** `{{TRANSACTIONS_URL}}/api/transactions/account/{accountId}`

Exemplo: `http://localhost:5002/api/transactions/account/a1b2c3d4-e5f6-7890-abcd-ef1234567890`

---

### 2.7 Obter Transação Específica

**GET** `{{TRANSACTIONS_URL}}/api/transactions/{transactionId}`

Exemplo: `http://localhost:5002/api/transactions/tx-111-222-333`

---

## 3️⃣ BALANCE QUERY SERVICE (Porta 5003)

### 3.1 Criar Projeção de Conta (Simular Evento)

**POST** `{{BALANCE_URL}}/api/balance/events/account-created`

```json
{
  "eventId": "e1e1e1e1-e1e1-e1e1-e1e1-e1e1e1e1e1e1",
  "timestamp": "2025-11-20T10:00:00Z",
  "eventType": "AccountCreatedEvent",
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "userId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "accountNumber": "1234-5678-9012-3456",
  "accountType": "Checking",
  "currency": "BRL"
}
```

---

### 3.2 Processar Evento de Crédito #1

**POST** `{{BALANCE_URL}}/api/balance/events/credit-processed`

```json
{
  "eventId": "c1c1c1c1-c1c1-c1c1-c1c1-c1c1c1c1c1c1",
  "timestamp": "2025-11-20T10:05:00Z",
  "eventType": "CreditProcessedEvent",
  "transactionId": "tx-111-222-333",
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 1500.00,
  "description": "Depósito inicial - Salário"
}
```

---

### 3.3 Processar Evento de Crédito #2

**POST** `{{BALANCE_URL}}/api/balance/events/credit-processed`

```json
{
  "eventId": "c2c2c2c2-c2c2-c2c2-c2c2-c2c2c2c2c2c2",
  "timestamp": "2025-11-20T10:10:00Z",
  "eventType": "CreditProcessedEvent",
  "transactionId": "tx-444-555-666",
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 500.00,
  "description": "Transferência recebida"
}
```

---

### 3.4 Processar Evento de Débito #1

**POST** `{{BALANCE_URL}}/api/balance/events/debit-processed`

```json
{
  "eventId": "d1d1d1d1-d1d1-d1d1-d1d1-d1d1d1d1d1d1",
  "timestamp": "2025-11-20T10:15:00Z",
  "eventType": "DebitProcessedEvent",
  "transactionId": "tx-777-888-999",
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 300.00,
  "description": "Pagamento de conta de luz"
}
```

---

### 3.5 Processar Evento de Débito #2

**POST** `{{BALANCE_URL}}/api/balance/events/debit-processed`

```json
{
  "eventId": "d2d2d2d2-d2d2-d2d2-d2d2-d2d2d2d2d2d2",
  "timestamp": "2025-11-20T10:20:00Z",
  "eventType": "DebitProcessedEvent",
  "transactionId": "tx-aaa-bbb-ccc",
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "amount": 150.00,
  "description": "Saque no caixa eletrônico"
}
```

---

### 3.6 Consultar Saldo Atual

**GET** `{{BALANCE_URL}}/api/balance/{accountId}`

Exemplo: `http://localhost:5003/api/balance/a1b2c3d4-e5f6-7890-abcd-ef1234567890`

**Resposta Esperada:**
```json
{
  "accountId": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "accountNumber": "1234-5678-9012-3456",
  "currentBalance": 1550.00,
  "currency": "BRL",
  "totalCredits": 2000.00,
  "totalDebits": 450.00,
  "transactionCount": 4,
  "lastUpdated": "2025-11-20T10:20:00Z"
}
```

📊 **Cálculo**: 1500 + 500 - 300 - 150 = **1550.00**

---

### 3.7 Consultar Histórico de Transações

**GET** `{{BALANCE_URL}}/api/balance/{accountId}/history`

Exemplo: `http://localhost:5003/api/balance/a1b2c3d4-e5f6-7890-abcd-ef1234567890/history`

---

### 3.8 Consultar Histórico com Paginação

**GET** `{{BALANCE_URL}}/api/balance/{accountId}/history?page=1&pageSize=2`

Exemplo: `http://localhost:5003/api/balance/a1b2c3d4-e5f6-7890-abcd-ef1234567890/history?page=1&pageSize=2`

---

### 3.9 Consultar Todas as Contas de um Usuário

**GET** `{{BALANCE_URL}}/api/balance/user/{userId}`

Exemplo: `http://localhost:5003/api/balance/user/f47ac10b-58cc-4372-a567-0e02b2c3d479`

---

## 🧪 Cenário de Teste Completo

### Fluxo: Novo Usuário com Múltiplas Transações

```
1. POST /api/accounts/register
   └─> Obter userId

2. POST /api/accounts (Criar conta corrente)
   └─> Obter accountId e accountNumber

3. POST /api/balance/events/account-created
   └─> Criar projeção no Balance Service

4. POST /api/transactions/credit (1000.00)
   └─> Obter transactionId

5. POST /api/balance/events/credit-processed (1000.00)
   └─> Atualizar projeção

6. POST /api/transactions/credit (500.00)

7. POST /api/balance/events/credit-processed (500.00)

8. GET /api/balance/{accountId}
   └─> Saldo: 1500.00

9. POST /api/transactions/debit (300.00)

10. POST /api/balance/events/debit-processed (300.00)

11. GET /api/balance/{accountId}
    └─> Saldo: 1200.00

12. GET /api/balance/{accountId}/history
    └─> Ver 3 transações
```

---

## 🔍 Validações no Banco de Dados

### Verificar Event Sourcing (TransactionsDB)

```sql
USE TransactionsDB;

-- Ver todos os eventos de transação
SELECT 
    EventId,
    AggregateId,
    AccountId,
    EventType,
    Amount,
    TransactionType,
    Timestamp,
    Version
FROM EventStore_Transactions
ORDER BY Timestamp DESC;

-- Ver snapshots de saldo
SELECT 
    AccountId,
    CurrentBalance,
    LastEventVersion,
    SnapshotTimestamp
FROM TransactionSnapshots;
```

### Verificar Projeções (BalanceQueryDB)

```sql
USE BalanceQueryDB;

-- Ver saldos atuais
SELECT 
    AccountId,
    AccountNumber,
    CurrentBalance,
    TotalCredits,
    TotalDebits,
    TransactionCount,
    LastUpdated
FROM BalanceProjections;

-- Ver histórico de transações
SELECT 
    TransactionId,
    AccountId,
    TransactionType,
    Amount,
    BalanceAfter,
    Description,
    Timestamp
FROM TransactionHistory
ORDER BY Timestamp DESC;

-- Ver eventos processados (idempotência)
SELECT 
    EventId,
    EventType,
    ProcessedAt,
    AccountId
FROM ProcessedEvents
ORDER BY ProcessedAt DESC;
```

### Verificar Contas (AccountsDB)

```sql
USE AccountsDB;

-- Ver usuários
SELECT 
    UserId,
    Email,
    FullName,
    CreatedAt,
    IsActive
FROM Users;

-- Ver contas
SELECT 
    AccountId,
    UserId,
    AccountNumber,
    AccountType,
    Currency,
    CreatedAt
FROM Accounts;

-- Ver eventos de contas
SELECT 
    EventId,
    AggregateId,
    EventType,
    Timestamp,
    Version
FROM EventStore_Accounts
ORDER BY Timestamp DESC;
```

---

## 📝 Notas Importantes

### GUIDs
- Use geradores online: https://www.guidgenerator.com/
- Ou no PowerShell: `[guid]::NewGuid()`

### Timestamps
- Use formato ISO 8601: `2025-11-20T10:30:00Z`
- Ou timestamp atual: `DateTime.UtcNow`

### Idempotência
- Nunca reutilize o mesmo `eventId`
- Cada evento deve ter um GUID único
- O sistema detecta duplicatas automaticamente

### Ordem de Execução
1. Sempre crie a conta no Accounts Service primeiro
2. Depois crie a projeção no Balance Service
3. Então processe transações no Transactions Service
4. E atualize as projeções no Balance Service

---

## 🐛 Troubleshooting

### Erro: "Conta não encontrada" no Balance Service
✅ Execute: `POST /api/balance/events/account-created` primeiro

### Erro: "Saldo insuficiente"
✅ Verifique o saldo atual: `GET /api/balance/{accountId}`

### Evento duplicado (Idempotência funcionando)
✅ Esperado! Use um novo `eventId`

### Saldo não atualiza
✅ Verifique se processou os eventos no Balance Service

---

## 📚 Recursos Adicionais

- **Swagger Accounts**: http://localhost:5001/swagger
- **Swagger Transactions**: http://localhost:5002/swagger
- **Swagger Balance**: http://localhost:5003/swagger

- **Postman Collection**: Importe este arquivo no Postman
- **REST Client (VS Code)**: Use a extensão REST Client

---

## 🎯 Checklist de Teste

- [ ] Registrar usuário
- [ ] Fazer login
- [ ] Criar conta corrente
- [ ] Criar conta poupança
- [ ] Criar projeção no Balance Service
- [ ] Processar crédito
- [ ] Atualizar projeção de crédito
- [ ] Consultar saldo
- [ ] Processar débito
- [ ] Atualizar projeção de débito
- [ ] Consultar histórico
- [ ] Testar saldo insuficiente
- [ ] Testar idempotência (evento duplicado)
- [ ] Validar Event Store no SQL
- [ ] Validar projeções no SQL
