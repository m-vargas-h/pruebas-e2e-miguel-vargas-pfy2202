import { errorDesdeGraphql } from '../../graphql/errores'

// Los errores de Apollo (CombinedGraphQLErrors, ServerError) se prueban con respuestas de MSW en DetalleDestino.test.jsx.
// Aquí se cubren los errores que no vienen de una respuesta del servidor.
describe('errorDesdeGraphql', () => {
    test('tiempo de espera agotado', () => {
        const error = new DOMException('Tiempo agotado', 'TimeoutError')
        expect(errorDesdeGraphql(error)).toMatchObject({ tipo: 'tiempoAgotado' })
    })

    test('falla de red (TypeError de fetch)', () => {
        expect(errorDesdeGraphql(new TypeError('Failed to fetch'))).toMatchObject({ tipo: 'red' })
    })

    test('cualquier otro error queda como desconocido', () => {
        expect(errorDesdeGraphql(new Error('Algo raro'))).toMatchObject({ tipo: 'desconocido', message: 'Algo raro' })
        expect(errorDesdeGraphql(undefined)).toMatchObject({ tipo: 'desconocido', message: 'Ocurrió un error inesperado.' })
    })
})
