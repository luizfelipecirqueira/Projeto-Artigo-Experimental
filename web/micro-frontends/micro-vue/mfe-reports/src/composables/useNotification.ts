// Composable para notificações que funciona com ou sem PrimeVue
import { getCurrentInstance } from 'vue'

export function useNotification() {
  const instance = getCurrentInstance()
  
  const notify = (options: { severity: string; summary: string; detail: string; life?: number }) => {
    // Tenta usar o Toast do PrimeVue se disponível
    const toast = instance?.appContext.config.globalProperties.$toast
    
    if (toast) {
      toast.add(options)
    } else {
      // Fallback para console
      console.log(`[${options.severity.toUpperCase()}] ${options.summary}: ${options.detail}`)
    }
  }
  
  return { notify }
}
