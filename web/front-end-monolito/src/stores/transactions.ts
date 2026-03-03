import { defineStore } from 'pinia'
import { ref } from 'vue'
import { transactionsService } from '@/services/api'
import type { TransactionDto, ProcessTransactionDto, BalanceDto } from '@/types'

export const useTransactionsStore = defineStore('transactions', () => {
  const transactions = ref<TransactionDto[]>([])
  const currentBalance = ref<BalanceDto | null>(null)
  const loading = ref(false)
  
  async function processCredit(data: ProcessTransactionDto) {
    loading.value = true
    try {
      const transaction = await transactionsService.processCredit(data)
      transactions.value.unshift(transaction)
      return transaction
    } finally {
      loading.value = false
    }
  }
  
  async function processDebit(data: ProcessTransactionDto) {
    loading.value = true
    try {
      const transaction = await transactionsService.processDebit(data)
      transactions.value.unshift(transaction)
      return transaction
    } finally {
      loading.value = false
    }
  }
  
  async function fetchAccountTransactions(accountNumber: string) {
    loading.value = true
    try {
      transactions.value = await transactionsService.getAccountTransactions(accountNumber)
    } finally {
      loading.value = false
    }
  }
  
  async function fetchBalance(accountNumber: string) {
    loading.value = true
    try {
      currentBalance.value = await transactionsService.getBalance(accountNumber)
      return currentBalance.value
    } finally {
      loading.value = false
    }
  }
  
  return {
    transactions,
    currentBalance,
    loading,
    processCredit,
    processDebit,
    fetchAccountTransactions,
    fetchBalance
  }
})
