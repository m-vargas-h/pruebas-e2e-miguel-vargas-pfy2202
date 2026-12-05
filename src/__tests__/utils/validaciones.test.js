import { esDestino, esHotel, esListaDe, esVuelo } from '../../utils/validaciones'
import { destinos } from '../../mocks/datos/destinos'
import { vuelos } from '../../mocks/datos/vuelos'
import { hoteles } from '../../mocks/datos/hoteles'

describe('validaciones de las respuestas de la API', () => {
    test('los datos del mock tienen el formato esperado', () => {
        expect(esListaDe(esDestino)(destinos)).toBe(true)
        expect(esListaDe(esVuelo)(vuelos)).toBe(true)
        expect(esListaDe(esHotel)(hoteles)).toBe(true)
    })

    test('esListaDe rechaza lo que no es arreglo o tiene un elemento inválido', () => {
        expect(esListaDe(esDestino)({ resultado: 'estructura inesperada' })).toBe(false)
        expect(esListaDe(esDestino)([destinos[0], { id: 'x' }])).toBe(false)
        expect(esListaDe(esDestino)([])).toBe(true)
    })

    test('esDestino exige textos no vacíos y actividades', () => {
        expect(esDestino(null)).toBe(false)
        expect(esDestino({ ...destinos[0], nombre: '   ' })).toBe(false)
        expect(esDestino({ ...destinos[0], actividades: 'Trekking' })).toBe(false)
    })

    test('esVuelo valida fechas, precio y asientos', () => {
        const vuelo = vuelos[0]
        expect(esVuelo(undefined)).toBe(false)
        expect(esVuelo({ ...vuelo, fechaSalida: 'no es fecha' })).toBe(false)
        expect(esVuelo({ ...vuelo, precio: -1 })).toBe(false)
        expect(esVuelo({ ...vuelo, asientosDisponibles: 2.5 })).toBe(false)
    })

    test('esHotel valida precio por noche y habitaciones', () => {
        const hotel = hoteles[0]
        expect(esHotel(null)).toBe(false)
        expect(esHotel({ ...hotel, precioNoche: Number.NaN })).toBe(false)
        expect(esHotel({ ...hotel, habitacionesDisponibles: '3' })).toBe(false)
    })
})
