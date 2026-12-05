import { act, renderHook } from '@testing-library/react'
import { ViajeProvider } from '../../context/ViajeProvider'
import { useViaje } from '../../hooks/useViaje'
import { guardarPlan } from '../../test-utils/renderizar'
import { vuelos } from '../../mocks/datos/vuelos'
import { hoteles } from '../../mocks/datos/hoteles'

// Pruebas del estado global del plan de viaje (Context) usando el hook useViaje
const usarPlan = () => renderHook(() => useViaje(), { wrapper: ViajeProvider })

const cusco = { id: 'cusco', nombre: 'Cusco', pais: 'Perú', continente: 'América' }
const roma = { id: 'roma', nombre: 'Roma', pais: 'Italia' }
const vueloCusco = vuelos.find(v => v.id === 'v-cus-2')   // 8 al 15 ene 2027: 7 noches
const vueloRoma = vuelos.find(v => v.id === 'v-rom-1')    // 10 al 24 ene 2027: 14 noches
const hotelCusco = hoteles.find(h => h.id === 'h-cus-1')

describe('ViajeProvider / useViaje', () => {
    test('useViaje fuera del proveedor lanza un error descriptivo', () => {
        jest.spyOn(console, 'error').mockImplementation(() => {})
        expect(() => renderHook(() => useViaje())).toThrow('useViaje debe usarse dentro de ViajeProvider')
        console.error.mockRestore()
    })

    test('parte con un plan vacío', () => {
        const { result } = usarPlan()
        expect(result.current.plan).toEqual({ destino: null, vuelo: null, hotel: null, pasajeros: 1, noches: 7 })
        expect(result.current.cantidadElegidos).toBe(0)
    })

    test('al elegir un vuelo guarda solo los datos básicos del destino y ajusta las noches', () => {
        const { result } = usarPlan()

        act(() => result.current.alternarOpcion('vuelo', cusco, vueloCusco))

        expect(result.current.plan.destino).toEqual({ id: 'cusco', nombre: 'Cusco', pais: 'Perú' })
        expect(result.current.plan.vuelo).toBe(vueloCusco)
        expect(result.current.plan.noches).toBe(7)
        expect(result.current.cantidadElegidos).toBe(1)
    })

    test('elegir una opción de otro destino reemplaza el plan pero conserva los pasajeros', () => {
        const { result } = usarPlan()
        act(() => {
            result.current.alternarOpcion('vuelo', cusco, vueloCusco)
            result.current.alternarOpcion('hotel', cusco, hotelCusco)
            result.current.cambiarCantidad('pasajeros', 4)
        })
        expect(result.current.cantidadElegidos).toBe(2)

        act(() => result.current.alternarOpcion('vuelo', roma, vueloRoma))

        expect(result.current.plan).toMatchObject({ destino: { id: 'roma' }, vuelo: vueloRoma, hotel: null, pasajeros: 4, noches: 14 })
    })

    test('cambiarCantidad redondea y limita los valores', () => {
        const { result } = usarPlan()

        act(() => result.current.cambiarCantidad('noches', '45'))
        expect(result.current.plan.noches).toBe(30)

        act(() => result.current.cambiarCantidad('pasajeros', 'abc'))
        expect(result.current.plan.pasajeros).toBe(1)

        act(() => result.current.cambiarCantidad('pasajeros', 2.6))
        expect(result.current.plan.pasajeros).toBe(3)
    })

    test('recupera el plan guardado y descarta opciones con formato inválido', () => {
        guardarPlan({ destino: cusco, vuelo: { id: 'roto' }, hotel: hotelCusco, pasajeros: 50, noches: 3 })
        const { result } = usarPlan()

        expect(result.current.plan).toMatchObject({ vuelo: null, hotel: hotelCusco, pasajeros: 9, noches: 3 })
    })

    test('un plan guardado corrupto o sin destino se ignora', () => {
        localStorage.setItem('plan-viaje', '{no es json')
        expect(usarPlan().result.current.plan.destino).toBeNull()

        localStorage.setItem('plan-viaje', JSON.stringify({ vuelo: vueloCusco }))
        expect(usarPlan().result.current.plan.vuelo).toBeNull()
    })

    test('vaciar deja el plan en blanco', () => {
        const { result } = usarPlan()
        act(() => result.current.alternarOpcion('hotel', cusco, hotelCusco))
        act(() => result.current.vaciar())
        expect(result.current.cantidadElegidos).toBe(0)
    })
})
