import '@testing-library/jest-dom'
import { configure } from '@testing-library/react'
import { server } from './mocks/server'
import { cambiarEscenario } from './mocks/escenario'

// Las páginas se cargan con React.lazy: en equipos más lentos, o con muchas suites en paralelo,
// el primer render puede tardar más que el segundo por defecto de findBy/waitFor
configure({ asyncUtilTimeout: 3000 })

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
