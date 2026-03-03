// MSW Setup para Node.js (usado pelo Cypress)
import { setupServer } from 'msw/node'
import { handlers } from './handlers.js'

export const server = setupServer(...handlers)
