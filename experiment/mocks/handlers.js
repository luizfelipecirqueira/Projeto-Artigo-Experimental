// Mock Service Worker - Configuração para simular backend
import { http, HttpResponse } from 'msw'
import { setupWorker } from 'msw/browser'

// Dados mockados consistentes
const mockAccounts = [
  { id: '1', accountType: 'Corrente', balance: 1500.00, currency: 'BRL', createdAt: '2024-01-01' },
  { id: '2', accountType: 'Poupança', balance: 5000.00, currency: 'BRL', createdAt: '2024-01-02' },
  { id: '3', accountType: 'Investimento', balance: 10000.00, currency: 'BRL', createdAt: '2024-01-03' }
]

const mockTransactions = [
  { id: '1', accountId: '1', type: 'credit', amount: 500.00, description: 'Salário', date: '2024-12-20' },
  { id: '2', accountId: '1', type: 'debit', amount: 150.00, description: 'Supermercado', date: '2024-12-21' },
  { id: '3', accountId: '2', type: 'credit', amount: 1000.00, description: 'Investimento', date: '2024-12-22' }
]

let accountIdCounter = 4
let transactionIdCounter = 4

// Handlers das APIs
export const handlers = [
  // Login
  http.post('*/api/accounts/login', async ({ request }) => {
    const body = await request.json()
    const { email, password } = body
    
    // Credenciais válidas mockadas
    if (email === 'lfcs18ts@gmail.com' && password === 'Teste@1234') {
      return HttpResponse.json({
        token: 'mock-jwt-token-12345',
        user: { id: '1', email, name: 'Usuario Teste' }
      }, { status: 200 })
    }
    
    return HttpResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    )
  }),

  // Listar contas
  http.get('*/api/accounts', () => {
    return HttpResponse.json(mockAccounts, { status: 200 })
  }),

  // Criar conta
  http.post('*/api/accounts', async ({ request }) => {
    const body = await request.json()
    const newAccount = {
      id: String(accountIdCounter++),
      accountType: body.accountType,
      balance: 0,
      currency: body.currency || 'BRL',
      createdAt: new Date().toISOString()
    }
    mockAccounts.push(newAccount)
    return HttpResponse.json(newAccount, { status: 201 })
  }),

  // Obter conta por ID
  http.get('*/api/accounts/:id', ({ params }) => {
    const account = mockAccounts.find(a => a.id === params.id)
    if (account) {
      return HttpResponse.json(account, { status: 200 })
    }
    return HttpResponse.json({ error: 'Not found' }, { status: 404 })
  }),

  // Listar transações
  http.get('*/api/transactions', ({ request }) => {
    const url = new URL(request.url)
    const accountId = url.searchParams.get('accountId')
    
    if (accountId) {
      const filtered = mockTransactions.filter(t => t.accountId === accountId)
      return HttpResponse.json(filtered, { status: 200 })
    }
    
    return HttpResponse.json(mockTransactions, { status: 200 })
  }),

  // Criar transação
  http.post('*/api/transactions', async ({ request }) => {
    const body = await request.json()
    const newTransaction = {
      id: String(transactionIdCounter++),
      accountId: body.accountId,
      type: body.type,
      amount: body.amount,
      description: body.description,
      date: new Date().toISOString()
    }
    mockTransactions.push(newTransaction)
    
    // Atualizar saldo da conta
    const account = mockAccounts.find(a => a.id === body.accountId)
    if (account) {
      if (body.type === 'credit') {
        account.balance += body.amount
      } else {
        account.balance -= body.amount
      }
    }
    
    return HttpResponse.json(newTransaction, { status: 201 })
  }),

  // Obter saldo (Balance Query Service)
  http.get('*/api/balance/:accountId', ({ params }) => {
    const account = mockAccounts.find(a => a.id === params.accountId)
    if (account) {
      const transactions = mockTransactions.filter(t => t.accountId === params.accountId)
      return HttpResponse.json({
        accountId: params.accountId,
        balance: account.balance,
        currency: account.currency,
        lastUpdated: new Date().toISOString(),
        transactionCount: transactions.length
      }, { status: 200 })
    }
    return HttpResponse.json({ error: 'Account not found' }, { status: 404 })
  }),

  // Relatórios
  http.get('*/api/reports/summary', () => {
    const totalBalance = mockAccounts.reduce((sum, acc) => sum + acc.balance, 0)
    const totalTransactions = mockTransactions.length
    
    return HttpResponse.json({
      totalAccounts: mockAccounts.length,
      totalBalance,
      totalTransactions,
      lastUpdate: new Date().toISOString()
    }, { status: 200 })
  })
]

// Setup do worker (browser)
export const worker = setupWorker(...handlers)
