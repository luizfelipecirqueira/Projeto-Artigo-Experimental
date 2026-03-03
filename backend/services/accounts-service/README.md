# Accounts Service

## Descrição
Microserviço responsável pelo gerenciamento de usuários e contas financeiras.

## Funcionalidades
- Registro de novos usuários
- Autenticação (login)
- Criação de contas financeiras
- Consulta de contas por usuário
- Event Sourcing para auditoria

## Tecnologias
- .NET 8
- Entity Framework Core
- SQL Server
- Swagger/OpenAPI
- BCrypt para hash de senhas

## Endpoints

### POST /api/accounts/register
Registra um novo usuário no sistema.

**Request Body:**
```json
{
  "email": "usuario@exemplo.com",
  "password": "senha123",
  "fullName": "Nome Completo"
}
```

### POST /api/accounts/login
Realiza login no sistema.

**Request Body:**
```json
{
  "email": "usuario@exemplo.com",
  "password": "senha123"
}
```

### POST /api/accounts
Cria uma nova conta financeira.

**Request Body:**
```json
{
  "userId": "guid-do-usuario",
  "accountType": "Checking",
  "currency": "BRL"
}
```

### GET /api/accounts/{id}
Obtém informações de uma conta específica.

### GET /api/accounts/user/{userId}
Lista todas as contas de um usuário.

## Como Executar

```powershell
cd backend/services/accounts-service
dotnet restore
dotnet run
```

Acesse: http://localhost:5001/swagger

## Porta
5001
