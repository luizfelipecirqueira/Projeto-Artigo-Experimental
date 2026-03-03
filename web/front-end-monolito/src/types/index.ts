export interface LoginDto {
  email: string
  password: string
}

export interface RegisterUserDto {
  email: string
  password: string
  fullName: string
}

export interface LoginResponseDto {
  userId: string
  email: string
  fullName: string
  token: string
}

export interface CreateAccountDto {
  userId: string
  accountType: string
  currency: string
}

export interface AccountDto {
  accountId: string
  userId: string
  accountNumber: string
  accountType: string
  currency: string
  createdAt: string
  isActive: boolean
}

export * from './transactions'
