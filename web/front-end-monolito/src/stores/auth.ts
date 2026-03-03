import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { accountsService } from '@/services/api'
import type { LoginDto, RegisterUserDto, LoginResponseDto } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<LoginResponseDto | null>(null)
  const token = ref<string | null>(localStorage.getItem('token'))
  
  const isAuthenticated = computed(() => !!token.value)
  
  async function login(credentials: LoginDto) {
    const response = await accountsService.login(credentials)
    user.value = response
    token.value = response.token
    localStorage.setItem('token', response.token)
    localStorage.setItem('user', JSON.stringify(response))
  }
  
  async function register(data: RegisterUserDto) {
    const response = await accountsService.register(data)
    user.value = response
    token.value = response.token
    localStorage.setItem('token', response.token)
    localStorage.setItem('user', JSON.stringify(response))
  }
  
  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
  
  function initializeAuth() {
    const storedUser = localStorage.getItem('user')
    if (storedUser && token.value) {
      user.value = JSON.parse(storedUser)
    }
  }
  
  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
    initializeAuth
  }
})
