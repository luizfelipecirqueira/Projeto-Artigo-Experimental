# Guia de Execução Passo a Passo

## Pré-requisitos

Certifique-se de ter instalado:
- ✅ .NET 8 SDK
- ✅ SQL Server (LocalDB, Express ou Full)
- ✅ Visual Studio 2022 ou VS Code
- ✅ SQL Server Management Studio ou Azure Data Studio (opcional)

## Passo 1: Configurar o Banco de Dados

### 1.1 Executar Scripts SQL

Abra o SQL Server Management Studio ou Azure Data Studio e execute os scripts na ordem:

```sql
-- 1. Criar databases
-- Execute: backend\scripts\01_CreateDatabases.sql

-- 2. Criar schema do Accounts Service
-- Execute: backend\scripts\02_AccountsService_Schema.sql

-- 3. Criar schema do Transactions Service
-- Execute: backend\scripts\03_TransactionsService_Schema.sql

-- 4. Criar schema do Balance Query Service
-- Execute: backend\scripts\04_BalanceQueryService_Schema.sql
```

### 1.2 Verificar Databases Criados

Execute no SQL Server:
```sql
SELECT name FROM sys.databases 
WHERE name IN ('AccountsDB', 'TransactionsDB', 'BalanceQueryDB');
```

## Passo 2: Configurar Connection Strings (se necessário)

Se você não estiver usando `localhost` com `Trusted_Connection`, edite os arquivos `appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=SEU_SERVIDOR;Database=NOME_DB;User Id=usuario;Password=senha;TrustServerCertificate=true;"
  }
}
```

## Passo 3: Restaurar Dependências

Abra 3 terminais PowerShell separados:

```powershell
# Terminal 1 - Shared
cd C:\Projeto-Dissertacao\backend\shared
dotnet restore

# Terminal 2 - Accounts Service
cd C:\Projeto-Dissertacao\backend\services\accounts-service
dotnet restore

# Terminal 3 - Transactions Service
cd C:\Projeto-Dissertacao\backend\services\transactions-service
dotnet restore

# Terminal 4 - Balance Query Service
cd C:\Projeto-Dissertacao\backend\services\balance-query-service
dotnet restore
```

## Passo 4: Executar os Microserviços

### Opção A: Executar via Terminal (Recomendado para testes)

```powershell
# Terminal 1 - Accounts Service (Porta 5001)
cd C:\Projeto-Dissertacao\backend\services\accounts-service
dotnet run

# Terminal 2 - Transactions Service (Porta 5002)
cd C:\Projeto-Dissertacao\backend\services\transactions-service
dotnet run

# Terminal 3 - Balance Query Service (Porta 5003)
cd C:\Projeto-Dissertacao\backend\services\balance-query-service
dotnet run
```

### Opção B: Executar via Visual Studio

1. Abra cada arquivo `.csproj` em instâncias separadas do Visual Studio
2. Configure como Multiple Startup Projects
3. Pressione F5 para executar todos

## Passo 5: Acessar o Swagger

Abra seu navegador e acesse:

- **Accounts Service**: http://localhost:5001/swagger
- **Transactions Service**: http://localhost:5002/swagger
- **Balance Query Service**: http://localhost:5003/swagger

## Passo 6: Testar o Fluxo Completo

### 6.1 Registrar um Usuário

No Swagger do **Accounts Service** (http://localhost:5001/swagger):

```
POST /api/accounts/register
```

Request Body:
```json
{
  "email": "joao@exemplo.com",
  "password": "senha123",
  "fullName": "João Silva"
}
```

**Copie o `userId` retornado!**

### 6.2 Criar uma Conta Financeira

No mesmo Swagger:

```
POST /api/accounts
```

Request Body:
```json
{
  "userId": "COLE_O_USERID_AQUI",
  "accountType": "Checking",
  "currency": "BRL"
}
```

**Copie o `accountId` retornado!**

### 6.3 Criar Projeção no Balance Query Service

No Swagger do **Balance Query Service** (http://localhost:5003/swagger):

```
POST /api/balance/events/account-created
```

Request Body (use os dados da conta criada):
```json
{
  "eventId": "NOVO_GUID_AQUI",
  "timestamp": "2025-11-20T10:00:00Z",
  "eventType": "AccountCreatedEvent",
  "accountId": "COLE_O_ACCOUNTID_AQUI",
  "userId": "COLE_O_USERID_AQUI",
  "accountNumber": "NUMERO_DA_CONTA_RETORNADO",
  "accountType": "Checking",
  "currency": "BRL"
}
```

### 6.4 Processar um Crédito

No Swagger do **Transactions Service** (http://localhost:5002/swagger):

```
POST /api/transactions/credit
```

Request Body:
```json
{
  "accountId": "COLE_O_ACCOUNTID_AQUI",
  "amount": 1000.00,
  "description": "Depósito inicial"
}
```

**Copie o `transactionId` retornado!**

### 6.5 Atualizar Projeção de Saldo (Crédito)

No Swagger do **Balance Query Service**:

```
POST /api/balance/events/credit-processed
```

Request Body:
```json
{
  "eventId": "NOVO_GUID_AQUI",
  "timestamp": "2025-11-20T10:05:00Z",
  "eventType": "CreditProcessedEvent",
  "transactionId": "COLE_O_TRANSACTIONID_AQUI",
  "accountId": "COLE_O_ACCOUNTID_AQUI",
  "amount": 1000.00,
  "description": "Depósito inicial"
}
```

### 6.6 Consultar Saldo

No Swagger do **Balance Query Service**:

```
GET /api/balance/{accountId}
```

Você deve ver:
```json
{
  "accountId": "...",
  "accountNumber": "...",
  "currentBalance": 1000.00,
  "currency": "BRL",
  "totalCredits": 1000.00,
  "totalDebits": 0.00,
  "transactionCount": 1,
  "lastUpdated": "..."
}
```

### 6.7 Processar um Débito

No Swagger do **Transactions Service**:

```
POST /api/transactions/debit
```

Request Body:
```json
{
  "accountId": "COLE_O_ACCOUNTID_AQUI",
  "amount": 250.00,
  "description": "Saque"
}
```

### 6.8 Atualizar Projeção de Saldo (Débito)

No Swagger do **Balance Query Service**:

```
POST /api/balance/events/debit-processed
```

Request Body:
```json
{
  "eventId": "NOVO_GUID_AQUI",
  "timestamp": "2025-11-20T10:10:00Z",
  "eventType": "DebitProcessedEvent",
  "transactionId": "COLE_O_NOVO_TRANSACTIONID_AQUI",
  "accountId": "COLE_O_ACCOUNTID_AQUI",
  "amount": 250.00,
  "description": "Saque"
}
```

### 6.9 Consultar Saldo Atualizado

```
GET /api/balance/{accountId}
```

Saldo esperado: **750.00** (1000 - 250)

### 6.10 Consultar Histórico de Transações

```
GET /api/balance/{accountId}/history
```

Você verá as 2 transações (crédito e débito).

## Passo 7: Validar Event Sourcing

### 7.1 Verificar Eventos no Accounts Service

Execute no SQL Server:
```sql
USE AccountsDB;
SELECT * FROM EventStore_Accounts ORDER BY Timestamp DESC;
```

### 7.2 Verificar Eventos no Transactions Service

```sql
USE TransactionsDB;
SELECT * FROM EventStore_Transactions ORDER BY Timestamp DESC;
SELECT * FROM TransactionSnapshots;
```

### 7.3 Verificar Projeções no Balance Query Service

```sql
USE BalanceQueryDB;
SELECT * FROM BalanceProjections;
SELECT * FROM TransactionHistory ORDER BY Timestamp DESC;
SELECT * FROM ProcessedEvents ORDER BY ProcessedAt DESC;
```

## Troubleshooting

### Erro de Conexão com Database
- Verifique se o SQL Server está rodando
- Confirme a connection string no `appsettings.json`
- Tente usar `Server=(localdb)\\mssqllocaldb` para LocalDB

### Porta já em uso
Edite o arquivo `appsettings.json` e altere a propriedade `Urls`:
```json
{
  "Urls": "http://localhost:NOVA_PORTA"
}
```

### Erro ao restaurar pacotes
```powershell
dotnet nuget locals all --clear
dotnet restore
```

## Próximos Passos

Após validar o funcionamento:
1. ✅ Implementar autenticação JWT real
2. ✅ Configurar RabbitMQ para eventos
3. ✅ Adicionar Docker/Docker Compose
4. ✅ Implementar testes automatizados
5. ✅ Adicionar logging centralizado
6. ✅ Configurar API Gateway

## Suporte

Para dúvidas sobre a arquitetura, consulte:
- `backend/README.md` - Visão geral
- `backend/services/*/README.md` - Documentação de cada serviço
