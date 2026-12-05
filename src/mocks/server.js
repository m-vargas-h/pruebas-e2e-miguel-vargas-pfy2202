import { setupServer } from 'msw/node'
import { handlers } from './handlers'

// Servidor mock para las pruebas (Node): usa los mismos handlers REST y GraphQL que el navegador
export const server = setupServer(...handlers)
