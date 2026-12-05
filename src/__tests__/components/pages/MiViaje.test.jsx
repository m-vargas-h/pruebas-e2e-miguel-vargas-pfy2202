import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MiViaje from '../../../components/pages/MiViaje'
import { guardarPlan, renderizar } from '../../../test-utils/renderizar'
import { vuelos } from '../../../mocks/datos/vuelos'
import { hoteles } from '../../../mocks/datos/hoteles'

const cusco = { id: 'cusco', nombre: 'Cusco', pais: 'Perú' }
const vuelo = vuelos.find(v => v.id === 'v-cus-1')        // 12 al 19 dic 2026, $ 389.900 por persona
const hotel = hoteles.find(h => h.id === 'h-cus-1')       // disponible 1 dic 2026 al 31 mar 2027, $ 89.000 por noche
const hotelTardio = hoteles.find(h => h.id === 'h-cus-3') // disponible desde el 5 ene 2027

// Fila del resumen (dt + dd) con el texto indicado
const filaResumen = (texto) => screen.getByText(texto, { selector: 'dt' }).parentElement

describe('Página Mi viaje', () => {
    test('sin opciones elegidas invita a explorar destinos', () => {
        renderizar(<MiViaje />)

        expect(screen.getByText(/Todavía no tienes un viaje planificado/)).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/destinos')
    })

    test('calcula el costo del vuelo por pasajero, del hotel por noche y el total', () => {
        guardarPlan({ destino: cusco, vuelo, hotel, pasajeros: 2, noches: 7 })
        renderizar(<MiViaje />)

        expect(screen.getByRole('heading', { name: 'Mi viaje a Cusco' })).toBeInTheDocument()
        expect(filaResumen('Vuelo (2 pasajeros)')).toHaveTextContent('$ 779.800')
        expect(filaResumen('Hotel (7 noches)')).toHaveTextContent('$ 623.000')
        expect(filaResumen('Total')).toHaveTextContent('$ 1.402.800')
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    test('al cambiar pasajeros y noches se recalcula el total', () => {
        guardarPlan({ destino: cusco, vuelo, hotel, pasajeros: 1, noches: 7 })
        renderizar(<MiViaje />)

        const pasajeros = screen.getByRole('spinbutton', { name: 'Pasajeros' })
        const noches = screen.getByRole('spinbutton', { name: 'Noches de hotel' })
        // fireEvent.change fija el valor completo del campo (con userEvent.clear el campo pasaría por el mínimo, 1)
        fireEvent.change(pasajeros, { target: { value: '3' } })
        fireEvent.change(noches, { target: { value: '1' } })

        expect(filaResumen('Vuelo (3 pasajeros)')).toHaveTextContent('$ 1.169.700')
        expect(filaResumen('Hotel (1 noche)')).toHaveTextContent('$ 89.000')
        expect(filaResumen('Total')).toHaveTextContent('$ 1.258.700')
        expect(JSON.parse(localStorage.getItem('plan-viaje'))).toMatchObject({ pasajeros: 3, noches: 1 })
    })

    test('las cantidades se mantienen dentro de los límites', () => {
        guardarPlan({ destino: cusco, vuelo, hotel })
        renderizar(<MiViaje />)

        const pasajeros = screen.getByRole('spinbutton', { name: 'Pasajeros' })
        fireEvent.change(pasajeros, { target: { value: '25' } })
        expect(pasajeros).toHaveValue(9)

        fireEvent.change(pasajeros, { target: { value: '0' } })
        expect(pasajeros).toHaveValue(1)
    })

    test('avisa cuando las fechas del vuelo no calzan con la disponibilidad del hotel', () => {
        guardarPlan({ destino: cusco, vuelo, hotel: hotelTardio })
        renderizar(<MiViaje />)

        expect(screen.getByRole('alert')).toHaveTextContent('Las fechas del vuelo no están dentro del período disponible del hotel')
    })

    test('con solo el vuelo elegido, el bloque del hotel invita a elegir uno', () => {
        guardarPlan({ destino: cusco, vuelo })
        renderizar(<MiViaje />)

        const bloqueHotel = screen.getByRole('heading', { name: 'Hotel' }).parentElement
        expect(within(bloqueHotel).getByText(/Aún no eliges una opción/)).toBeInTheDocument()
        expect(within(bloqueHotel).getByRole('link', { name: 'Ver opciones del destino' })).toHaveAttribute('href', '/destinos/cusco')
        expect(filaResumen('Hotel (7 noches)')).toHaveTextContent('—')
        expect(filaResumen('Total')).toHaveTextContent('$ 389.900')
    })

    test('con solo el hotel elegido, el vuelo aparece pendiente', () => {
        guardarPlan({ destino: cusco, hotel })
        renderizar(<MiViaje />)

        expect(filaResumen('Vuelo (1 pasajero)')).toHaveTextContent('—')
        expect(screen.getByText('Hotel Inti Raymi')).toBeInTheDocument()
    })

    test('"Vaciar plan" borra la selección', async () => {
        guardarPlan({ destino: cusco, vuelo, hotel })
        renderizar(<MiViaje />)

        await userEvent.click(screen.getByRole('button', { name: 'Vaciar plan' }))

        expect(screen.getByText(/Todavía no tienes un viaje planificado/)).toBeInTheDocument()
        expect(JSON.parse(localStorage.getItem('plan-viaje'))).toMatchObject({ destino: null, vuelo: null, hotel: null })
    })
})
