import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AppRoutes from '../../routes/AppRoutes'
import { renderizar } from '../../test-utils/renderizar'

// Flujo completo como lo haría un usuario: inicio → destinos → detalle → elegir vuelo y hotel → Mi viaje.
// Recorre componentes conectados por el router, el estado global (Context) y las dos APIs mock (REST y GraphQL).
describe('Flujo: planificar un viaje', () => {
    test('el usuario arma su viaje a Torres del Paine y ve el total en Mi viaje', async () => {
        const usuario = userEvent.setup()
        renderizar(<AppRoutes />, { ruta: '/' })

        await usuario.click(await screen.findByRole('link', { name: 'Explorar destinos' }))
        await usuario.type(await screen.findByRole('searchbox'), 'paine')
        await usuario.click(screen.getByRole('link', { name: 'Ver vuelos y hoteles' }))

        expect(await screen.findByRole('heading', { level: 2, name: 'Torres del Paine' })).toBeInTheDocument()

        // Vuelo de Sky Airline: 3 al 10 de enero de 2027 (7 noches)
        await screen.findByText(/vuelos · ordenados por precio/)
        const vuelo = screen.getByRole('heading', { level: 4, name: 'Sky Airline' }).closest('article')
        await usuario.click(within(vuelo).getByRole('button', { name: 'Elegir este vuelo' }))

        await usuario.click(screen.getByRole('button', { name: 'Hoteles' }))
        await screen.findByText(/hoteles · ordenados por precio/)
        const hotel = screen.getAllByRole('article').find(t => within(t).queryByRole('button', { name: 'Elegir este hotel' }))
        const nombreHotel = within(hotel).getByRole('heading', { level: 4 }).textContent
        await usuario.click(within(hotel).getByRole('button', { name: 'Elegir este hotel' }))

        expect(screen.getByLabelText('2 opciones elegidas')).toBeInTheDocument()
        await usuario.click(screen.getByRole('link', { name: 'Ver mi viaje →' }))

        expect(await screen.findByRole('heading', { name: 'Mi viaje a Torres del Paine' })).toBeInTheDocument()
        expect(screen.getByText('Sky Airline')).toBeInTheDocument()
        expect(screen.getByText(nombreHotel)).toBeInTheDocument()
        // Las noches se ajustaron solas a la duración del vuelo
        expect(screen.getByRole('spinbutton', { name: 'Noches de hotel' })).toHaveValue(7)
        expect(screen.getByText('Total', { selector: 'dt' }).nextSibling).toHaveTextContent(/^\$ [\d.]+$/)
        expect(screen.getByRole('link', { name: /^Mi viaje/ })).toHaveAttribute('aria-current', 'page')
    })
})
