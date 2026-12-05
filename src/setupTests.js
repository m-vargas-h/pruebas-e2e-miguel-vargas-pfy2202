import '@testing-library/jest-dom'
import { server } from './mocks/server'
import { cambiarEscenario } from './mocks/escenario'

// Cualquier petición sin handler hace fallar la prueba: así ninguna llamada llega a un backend real
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

// Cada prueba parte limpia: handlers originales, escenario normal y almacenamiento vacío
afterEach(() => {
    server.resetHandlers()
    cambiarEscenario('normal')
    localStorage.clear()
    sessionStorage.clear()
})

afterAll(() => server.close())
