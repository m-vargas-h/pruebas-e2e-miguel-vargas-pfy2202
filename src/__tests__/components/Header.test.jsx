import { screen, within } from '@testing-library/react'
import Header from '../../components/Header'
import { renderizar } from '../../test-utils/renderizar'
import { vuelos } from '../../mocks/datos/vuelos'
import { hoteles } from '../../mocks/datos/hoteles'

describe('Header', () => {
    test('muestra la marca y los enlaces del menú principal', () => {
        renderizar(<Header />)

        expect(screen.getByRole('link', { name: 'Viajes Horizonte' })).toHaveAttribute('href', '/')
        const menu = within(screen.getByRole('navigation'))
        expect(menu.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/')
        expect(menu.getByRole('link', { name: 'Destinos' })).toHaveAttribute('href', '/destinos')
        expect(menu.getByRole('link', { name: /mi viaje/i })).toHaveAttribute('href', '/mi-viaje')
    })

    test('marca como activo el enlace de la ruta actual', () => {
        renderizar(<Header />, { ruta: '/destinos' })

        expect(screen.getByRole('link', { name: 'Destinos' })).toHaveAttribute('aria-current', 'page')
        expect(screen.getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current')
    })

    test('sin opciones elegidas no muestra el contador', () => {
        renderizar(<Header />)
        expect(screen.queryByLabelText(/opciones elegidas/i)).not.toBeInTheDocument()
    })

    test('muestra cuántas opciones tiene el plan guardado', () => {
        const destino = { id: 'cusco', nombre: 'Cusco', pais: 'Perú' }
        const vuelo = vuelos.find(v => v.destinoId === 'cusco')
        const hotel = hoteles.find(h => h.destinoId === 'cusco')
        localStorage.setItem('plan-viaje', JSON.stringify({ destino, vuelo, hotel, pasajeros: 2, noches: 7 }))

        renderizar(<Header />)

        expect(screen.getByLabelText('2 opciones elegidas')).toHaveTextContent('2')
    })
})
