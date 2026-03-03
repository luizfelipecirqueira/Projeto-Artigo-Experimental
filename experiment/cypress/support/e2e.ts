// ***********************************************************
// Support file - Comandos customizados e configuração global
// ***********************************************************

import './commands';

// Setup MSW (Mock Service Worker) para interceptar requests
beforeEach(() => {
  // Interceptar todas as requisições para o backend e mockar respostas
  
  // Login
  cy.intercept('POST', '**/api/accounts/login', (req) => {
    const { email, password } = req.body;
    if (email === 'lfcs18ts@gmail.com' && password === 'Teste@1234') {
      req.reply({
        statusCode: 200,
        body: {
          token: 'mock-jwt-token-12345',
          user: { id: '1', email, name: 'Usuario Teste' }
        }
      });
    } else {
      req.reply({ statusCode: 401, body: { error: 'Invalid credentials' } });
    }
  }).as('loginRequest');
  
  // Listar contas
  cy.intercept('GET', '**/api/accounts', {
    statusCode: 200,
    body: [
      { id: '1', accountType: 'Corrente', balance: 1500.00, currency: 'BRL', createdAt: '2024-01-01' },
      { id: '2', accountType: 'Poupança', balance: 5000.00, currency: 'BRL', createdAt: '2024-01-02' },
      { id: '3', accountType: 'Investimento', balance: 10000.00, currency: 'BRL', createdAt: '2024-01-03' }
    ]
  }).as('getAccounts');
  
  // Criar conta
  cy.intercept('POST', '**/api/accounts', (req) => {
    req.reply({
      statusCode: 201,
      body: {
        id: String(Math.random() * 1000),
        accountType: req.body.accountType,
        balance: 0,
        currency: req.body.currency || 'BRL',
        createdAt: new Date().toISOString()
      }
    });
  }).as('createAccount');
  
  // Listar transações
  cy.intercept('GET', '**/api/transactions*', {
    statusCode: 200,
    body: [
      { id: '1', accountId: '1', type: 'credit', amount: 500.00, description: 'Salário', date: '2024-12-20' },
      { id: '2', accountId: '1', type: 'debit', amount: 150.00, description: 'Supermercado', date: '2024-12-21' },
      { id: '3', accountId: '2', type: 'credit', amount: 1000.00, description: 'Investimento', date: '2024-12-22' }
    ]
  }).as('getTransactions');
  
  // Criar transação
  cy.intercept('POST', '**/api/transactions', (req) => {
    req.reply({
      statusCode: 201,
      body: {
        id: String(Math.random() * 1000),
        accountId: req.body.accountId,
        type: req.body.type,
        amount: req.body.amount,
        description: req.body.description,
        date: new Date().toISOString()
      }
    });
  }).as('createTransaction');
  
  // Obter saldo
  cy.intercept('GET', '**/api/balance/*', (req) => {
    const accountId = req.url.split('/').pop();
    req.reply({
      statusCode: 200,
      body: {
        accountId,
        balance: 1500.00,
        currency: 'BRL',
        lastUpdated: new Date().toISOString(),
        transactionCount: 3
      }
    });
  }).as('getBalance');
  
  // Relatórios
  cy.intercept('GET', '**/api/reports/summary', {
    statusCode: 200,
    body: {
      totalAccounts: 3,
      totalBalance: 16500.00,
      totalTransactions: 3,
      lastUpdate: new Date().toISOString()
    }
  }).as('getReportsSummary');
  
  // Limpar estado
  cy.clearLocalStorage();
  cy.clearCookies();
});

// Desabilita exceções não capturadas (opcional)
Cypress.on('uncaught:exception', (err, runnable) => {
  // Retorne false para prevenir que o Cypress falhe o teste
  // em caso de exceções não capturadas na aplicação
  console.warn('Uncaught exception:', err.message);
  return false;
});

// Hook após cada teste
afterEach(function() {
  // Log de falhas
  if (this.currentTest?.state === 'failed') {
    console.error(`Test failed: ${this.currentTest.title}`);
  }
});
