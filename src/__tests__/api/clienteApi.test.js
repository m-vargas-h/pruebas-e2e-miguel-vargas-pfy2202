import { http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { pedir } from '../../api/clienteApi'
import { destinos } from '../../mocks/datos/destinos'

// Las respuestas vienen del servidor MSW (src/mocks/handlers.js); server.use() las reemplaza en una sola prueba
const pedirSinCancelar = (ruta) => pedir(ruta, new AbortController().signal)

describe('cliente de la API REST', () => {
    test('GET /api/destinos devuelve la lista del mock', async () => {
        const datos = await pedirSinCancelar('/destinos')
        expect(datos).toHaveLength(destinos.length)
        expect(datos[0]).toMatchObject({ id: 'cusco', nombre: 'Cusco' })
    })

    test('un destino inexistente produce un error noEncontrado con el mensaje del servidor', async () => {
        await expect(pedirSinCancelar('/destinos/atlantida')).rejects.toMatchObject({
            tipo: 'noEncontrado',
            message: 'El destino "atlantida" no existe',
        })
    })

    test('un error 500 se traduce como error del servidor', async () => {
        server.use(http.get('/api/destinos', () => HttpResponse.json({}, { status: 500 })))
        await expect(pedirSinCancelar('/destinos')).rejects.toMatchObject({ tipo: 'servidor', status: 500 })
    })

    test('una falla de red se traduce como error de conexión', async () => {
        server.use(http.get('/api/destinos', () => HttpResponse.error()))
        await expect(pedirSinCancelar('/destinos')).rejects.toMatchObject({ tipo: 'red' })
    })

    test('una respuesta que no es JSON se informa como formato inválido', async () => {
        server.use(http.get('/api/destinos', () => new HttpResponse('<html>', { headers: { 'Content-Type': 'text/html' } })))
        await expect(pedirSinCancelar('/destinos')).rejects.toMatchObject({ tipo: 'formatoInvalido' })
    })

    test('una petición cancelada se propaga sin convertirla en ErrorApi', async () => {
        const controlador = new AbortController()
        const promesa = pedir('/destinos', controlador.signal)
        controlador.abort()
        await expect(promesa).rejects.toHaveProperty('name', 'AbortError')
    })
})

describe('cliente de la API REST: casos límite', () => {
    afterEach(() => jest.restoreAllMocks())

    test('si se agota el tiempo de espera se informa como tiempoAgotado', async () => {
        jest.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new DOMException('Tiempo agotado', 'TimeoutError'))
        await expect(pedirSinCancelar('/destinos')).rejects.toMatchObject({
            tipo: 'tiempoAgotado',
            message: 'La respuesta superó los 5 segundos de espera.',
        })
    })

    test('un error HTTP con cuerpo que no es JSON igual se traduce según su estado', async () => {
        server.use(http.get('/api/destinos', () => new HttpResponse('Bad Gateway', { status: 502 })))
        await expect(pedirSinCancelar('/destinos')).rejects.toMatchObject({ tipo: 'servidor', status: 502 })
    })
})
