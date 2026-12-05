import { ErrorApi, TIPOS_ERROR, errorDesdeRespuesta } from '../../api/errores'

describe('ErrorApi', () => {
    test('expone título y sugerencia según su tipo', () => {
        const error = new ErrorApi('servidor', 'Falla', 500)
        expect(error).toBeInstanceOf(Error)
        expect(error.name).toBe('ErrorApi')
        expect(error.status).toBe(500)
        expect(error.titulo).toBe(TIPOS_ERROR.servidor.titulo)
        expect(error.sugerencia).toBe(TIPOS_ERROR.servidor.sugerencia)
    })

    test('solo un recurso inexistente no es reintentable', () => {
        expect(new ErrorApi('noEncontrado', '').reintentable).toBe(false)
        expect(new ErrorApi('red', '').reintentable).toBe(true)
    })
})

describe('errorDesdeRespuesta', () => {
    test('404 usa el mensaje del servidor o uno por defecto', () => {
        expect(errorDesdeRespuesta(404, { mensaje: 'No existe' })).toMatchObject({ tipo: 'noEncontrado', message: 'No existe', status: 404 })
        expect(errorDesdeRespuesta(404, null).message).toBe('El recurso solicitado no existe.')
    })

    test('5xx se traduce como error del servidor', () => {
        expect(errorDesdeRespuesta(503, null)).toMatchObject({ tipo: 'servidor', status: 503 })
    })

    test('otros estados quedan como error desconocido', () => {
        expect(errorDesdeRespuesta(400, { mensaje: 'Solicitud inválida' }).message).toBe('Error 400: Solicitud inválida')
        expect(errorDesdeRespuesta(401, null)).toMatchObject({ tipo: 'desconocido', status: 401 })
    })
})
