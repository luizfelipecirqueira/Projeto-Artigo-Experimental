import mitt from 'mitt'

export type Events = {
  'user-logged-in': { userId: string; email: string }
  'user-logged-out': void
  'account-created': { accountId: string; accountNumber: string }
  'transaction-created': { transactionId: string; amount: number }
  'mfe-loaded': { name: string }
  'mfe-error': { name: string; error: string }
}

export const eventBus = mitt<Events>()

// Log de eventos em desenvolvimento
if (import.meta.env.DEV) {
  eventBus.on('*', (type, data) => {
    console.log('📡 Event:', type, data)
  })
}
