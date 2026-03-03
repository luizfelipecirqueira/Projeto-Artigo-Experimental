export interface CreateTransactionDto {
  accountNumber: string
  type: string
  amount: number
  description: string
}

export interface ProcessTransactionDto {
  accountNumber: string
  amount: number
  description: string
}

export interface TransactionDto {
  transactionId: string
  accountNumber: string
  type: string
  amount: number
  description: string
  createdAt: string
}

export interface BalanceDto {
  accountNumber: string
  currentBalance: number
  currency?: string
  totalCredits?: number
  totalDebits?: number
  transactionCount?: number
  lastUpdated: string
}
