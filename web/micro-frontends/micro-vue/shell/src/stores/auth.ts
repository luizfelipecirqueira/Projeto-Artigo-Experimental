import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'
import { eventBus } from '../utils/eventBus'

export interface LoginDto {
  email: string
  password: string
}

export interface RegisterUserDto {
  fullName: string
  email: string
  password: string
}

export interface LoginResponseDto {
  userId: string
  fullName: string
  email: string
  token: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<LoginResponseDto | null>(null)
  const token = ref<string | null>(null)
  
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  
  const initializeAuth = () => {
    const storedToken = localStorage.getItem('token')
    const storedUser = localStorage.getItem('user')
    
    if (storedToken && storedUser) {
      token.value = storedToken
      user.value = JSON.parse(storedUser)
    }
  }
  
  const login = async (credentials: LoginDto) => {
    const { data } = await axios.post<LoginResponseDto>(
      'http://localhost:5001/api/accounts/login',
      credentials
    )
    
    token.value = data.token
    user.value = data
    
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data))
    
    eventBus.emit('user-logged-in', {
      userId: data.userId,
      email: data.email
    })
    
    return data
  }
  
  const register = async (userData: RegisterUserDto) => {
    const { data } = await axios.post<LoginResponseDto>(
      'http://localhost:5001/api/accounts/register',
      userData
    )
    
    token.value = data.token
    user.value = data
    
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data))
    
    eventBus.emit('user-logged-in', {
      userId: data.userId,
      email: data.email
    })
    
    return data
  }
  
  const logout = () => {
    token.value = null
    user.value = null
    
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    
    eventBus.emit('user-logged-out')
  }
  
  return {
    user,
    token,
    isAuthenticated,
    initializeAuth,
    login,
    register,
    logout
  }
})
