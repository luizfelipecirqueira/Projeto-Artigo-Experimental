import { defineStore } from 'pinia'
import { ref } from 'vue'
import { accountsService } from '@/services/api'
import type { AccountDto, CreateAccountDto } from '@/types'
import { useAuthStore } from './auth'

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<AccountDto[]>([])
  const loading = ref(false)
  
  async function fetchUserAccounts() {
    const authStore = useAuthStore()
    if (!authStore.user?.userId) return
    
    loading.value = true
    try {
      accounts.value = await accountsService.getUserAccounts(authStore.user.userId)
    } finally {
      loading.value = false
    }
  }
  
  async function createAccount(data: CreateAccountDto) {
    loading.value = true
    try {
      const newAccount = await accountsService.createAccount(data)
      accounts.value.push(newAccount)
      return newAccount
    } finally {
      loading.value = false
    }
  }
  
  async function getAccountById(id: string) {
    loading.value = true
    try {
      return await accountsService.getAccount(id)
    } finally {
      loading.value = false
    }
  }
  
  return {
    accounts,
    loading,
    fetchUserAccounts,
    createAccount,
    getAccountById
  }
})
