import { createContext, useContext, ReactNode } from 'react'
import mitt, { Emitter } from 'mitt'

type Events = {
  'user-logged-in': any
  'user-logged-out': any
  'account-created': any
  'transaction-created': any
  'mfe-loaded': { name: string }
  'mfe-error': { name: string; error: Error }
}

const eventBus: Emitter<Events> = mitt<Events>()

const EventBusContext = createContext<Emitter<Events>>(eventBus)

export function EventBusProvider({ children }: { children: ReactNode }) {
  return (
    <EventBusContext.Provider value={eventBus}>
      {children}
    </EventBusContext.Provider>
  )
}

export function useEventBus() {
  return useContext(EventBusContext)
}
