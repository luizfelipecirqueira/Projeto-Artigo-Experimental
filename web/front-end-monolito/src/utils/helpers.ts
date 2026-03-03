export const accountTypeLabels: Record<string, string> = {
  'Checking': 'Conta Corrente',
  'Savings': 'Conta Poupança'
}

export const accountTypeIcons: Record<string, string> = {
  'Checking': 'pi pi-wallet',
  'Savings': 'pi pi-money-bill'
}

export const getAccountTypeLabel = (type: string): string => {
  return accountTypeLabels[type] || type
}

export const getAccountTypeIcon = (type: string): string => {
  return accountTypeIcons[type] || 'pi pi-wallet'
}

export const formatCurrency = (value: number, currency: string = 'BRL'): string => {
  const locales: Record<string, string> = {
    'BRL': 'pt-BR',
    'USD': 'en-US',
    'EUR': 'de-DE',
    'GBP': 'en-GB'
  }
  
  return new Intl.NumberFormat(locales[currency] || 'pt-BR', {
    style: 'currency',
    currency: currency
  }).format(value)
}

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}
