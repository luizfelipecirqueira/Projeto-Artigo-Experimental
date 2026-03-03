import { useRef } from 'react'
import { Toast } from 'primereact/toast'

export function useToastRef() {
  return useRef<Toast>(null)
}
