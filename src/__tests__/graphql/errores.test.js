import { ServerParseError } from '@apollo/client'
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

describe('errorDesdeGraphql: respuestas del servidor que no se pueden leer', () => {
    test('una respuesta GraphQL que no es JSON se informa como formato inválido', () => {
        const error = new ServerParseError(new SyntaxError('Unexpected token <'), {
            response: new Response('<html>', { status: 200 }),
            bodyText: '<html>',
        })
        expect(errorDesdeGraphql(error)).toMatchObject({
            tipo: 'formatoInvalido',
            message: 'La respuesta del servidor no es un JSON válido.',
        })
    })
})
