import { fetchConTiempoLimite } from '../../graphql/cliente'

// fetch del cliente Apollo: agrega el tiempo límite y respeta la cancelación que envía Apollo
describe('fetch con tiempo límite del cliente GraphQL', () => {
    let fetchEspia

    beforeEach(() => {
        fetchEspia = jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}'))
    })
    afterEach(() => fetchEspia.mockRestore())

    test('sin señal de cancelación usa solo el tiempo límite', async () => {
        await fetchConTiempoLimite('/graphql')

        const [uri, opciones] = fetchEspia.mock.calls[0]
        expect(uri).toBe('/graphql')
        expect(opciones.signal).toBeInstanceOf(AbortSignal)
        expect(opciones.signal.aborted).toBe(false)
    })

    test('combina la señal de Apollo con el tiempo límite y mantiene las demás opciones', async () => {
        const controlador = new AbortController()
        await fetchConTiempoLimite('/graphql', { method: 'POST', signal: controlador.signal })

        const [, opciones] = fetchEspia.mock.calls[0]
        expect(opciones.method).toBe('POST')
        expect(opciones.signal).not.toBe(controlador.signal)

        controlador.abort()
        expect(opciones.signal.aborted).toBe(true)
    })
})
