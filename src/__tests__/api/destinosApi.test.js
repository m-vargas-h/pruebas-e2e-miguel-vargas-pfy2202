import { http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'
import { RUTAS, consultarApi, leerCache, precargar } from '../../api/destinosApi'

// Precarga de destinos (al pasar el mouse sobre un enlace) y validación del formato de la respuesta
describe('API de destinos', () => {
    test('precargar guarda el destino en caché antes de abrir su página', async () => {
        precargar(RUTAS.destino('roma'))
        await consultarApi(RUTAS.destino('roma')).promesa
        expect(leerCache(RUTAS.destino('roma')).datos).toMatchObject({ id: 'roma', nombre: 'Roma' })
    })

    test('si el destino ya está en caché, precargar no vuelve a pedirlo', () => {
        const fetchEspia = jest.spyOn(globalThis, 'fetch')
        precargar(RUTAS.destino('roma'))
        expect(fetchEspia).not.toHaveBeenCalled()
        fetchEspia.mockRestore()
    })

    test('una precarga fallida no lanza errores', async () => {
        server.use(http.get('/api/destinos/:id', () => HttpResponse.json({}, { status: 500 })))
        expect(() => precargar(RUTAS.destino('kioto'))).not.toThrow()
        await expect(consultarApi(RUTAS.destino('kioto')).promesa).rejects.toMatchObject({ tipo: 'servidor' })
    })

    test('una lista con formato inválido se rechaza y no se guarda en caché', async () => {
        server.use(http.get('/api/destinos', () => HttpResponse.json([{ id: 1 }])))
        await expect(consultarApi(RUTAS.destinos).promesa).rejects.toMatchObject({ tipo: 'formatoInvalido' })
        expect(leerCache(RUTAS.destinos)).toBeNull()
    })
})
