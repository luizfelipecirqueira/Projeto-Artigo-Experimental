# Mocks do Backend - MSW

Este diretório contém os mocks do backend usando **Mock Service Worker (MSW)**.

## Por que usar mocks?

✅ **Consistência**: Mesmos dados em todos os testes  
✅ **Performance**: Respostas instantâneas, sem latência de rede  
✅ **Isolamento**: Testa apenas o frontend  
✅ **Economia**: Não precisa rodar backend real  
✅ **Confiabilidade**: Sem falhas de rede ou banco de dados  

## Estrutura

- `handlers.js` - Define os endpoints mockados e respostas
- `server.js` - Setup do MSW para Node.js (Cypress)

## APIs Mockadas

### Accounts Service (porta 5001)
- POST `/api/accounts/login` - Login com credenciais
- GET `/api/accounts` - Listar contas
- POST `/api/accounts` - Criar conta
- GET `/api/accounts/:id` - Obter conta específica

### Transactions Service (porta 5002)
- GET `/api/transactions` - Listar transações
- POST `/api/transactions` - Criar transação

### Balance Query Service (porta 5003)
- GET `/api/balance/:accountId` - Obter saldo atualizado
- GET `/api/reports/summary` - Relatório resumido

## Credenciais Válidas

- **Email**: `lfcs18ts@gmail.com`
- **Password**: `Teste@1234`

## Dados Mockados

### Contas (3 contas pré-criadas)
1. Corrente - R$ 1.500,00
2. Poupança - R$ 5.000,00
3. Investimento - R$ 10.000,00

### Transações (3 transações de exemplo)
- Crédito de R$ 500,00 (Salário)
- Débito de R$ 150,00 (Supermercado)
- Crédito de R$ 1.000,00 (Investimento)
