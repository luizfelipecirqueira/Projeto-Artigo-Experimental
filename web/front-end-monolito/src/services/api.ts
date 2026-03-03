import axios from 'axios'
import type { 
  LoginDto, 
  RegisterUserDto, 
  LoginResponseDto, 
  CreateAccountDto, 
  AccountDto,
  CreateTransactionDto,
  ProcessTransactionDto,
  TransactionDto,
  BalanceDto
} from '@/types'

const apiAccounts = axios.create({
  baseURL: 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

const apiTransactions = axios.create({
  baseURL: 'http://localhost:5002/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

const apiBalance = axios.create({
  baseURL: 'http://localhost:5003/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

apiAccounts.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiTransactions.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiBalance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const accountsService = {
  async login(credentials: LoginDto): Promise<LoginResponseDto> {
    const { data } = await apiAccounts.post<LoginResponseDto>('/accounts/login', credentials)
    return data
  },
  
  async register(userData: RegisterUserDto): Promise<LoginResponseDto> {
    const { data } = await apiAccounts.post<LoginResponseDto>('/accounts/register', userData)
    return data
  },
  
  async createAccount(accountData: CreateAccountDto): Promise<AccountDto> {
    const { data } = await apiAccounts.post<AccountDto>('/accounts', accountData)
    return data
  },
  
  async getAccount(id: string): Promise<AccountDto> {
    const { data } = await apiAccounts.get<AccountDto>(`/accounts/${id}`)
    return data
  },
  
  async getUserAccounts(userId: string): Promise<AccountDto[]> {
    const { data } = await apiAccounts.get<AccountDto[]>(`/accounts/user/${userId}`)
    return data
  }
}

export const transactionsService = {
  async processCredit(transaction: ProcessTransactionDto): Promise<TransactionDto> {
    const { data } = await apiTransactions.post<TransactionDto>('/transactions/credit', transaction)
    return data
  },
  
  async processDebit(transaction: ProcessTransactionDto): Promise<TransactionDto> {
    const { data } = await apiTransactions.post<TransactionDto>('/transactions/debit', transaction)
    return data
  },
  
  async getTransaction(id: string): Promise<TransactionDto> {
    const { data } = await apiTransactions.get<TransactionDto>(`/transactions/${id}`)
    return data
  },
  
  async getAccountTransactions(accountNumber: string): Promise<TransactionDto[]> {
    const { data } = await apiTransactions.get<TransactionDto[]>(`/transactions/account/${accountNumber}`)
    return data
  },
  
  async getBalance(accountNumber: string): Promise<BalanceDto> {
    const { data } = await apiTransactions.get<BalanceDto>(`/transactions/balance/${accountNumber}`)
    return data
  }
}

export const balanceService = {
  async getBalance(accountNumber: string): Promise<BalanceDto> {
    const { data } = await apiBalance.get<BalanceDto>(`/balance/${accountNumber}`)
    return data
  },
  
  async getAllBalances(): Promise<BalanceDto[]> {
    const { data } = await apiBalance.get<BalanceDto[]>('/balance')
    return data
  }
}

export default apiAccounts
