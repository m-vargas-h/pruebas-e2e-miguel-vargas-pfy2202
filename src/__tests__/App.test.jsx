import { render, screen, within } from '@testing-library/react'
import App from '../App'

// Igual que App.test.js de la guía, pero con App completa: BrowserRouter, Apollo y el plan de viaje.
// jsdom parte en "/", así que se muestra la página de inicio.
describe('App', () => {
    test('renderiza la página de inicio con los destinos del mock REST', async () => {
        render(<App />)

        expect(await screen.findByRole('heading', { name: 'Planifica tu próximo viaje' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/destinos')

        // Mientras responde MSW se ve el indicador de carga y luego los accesos rápidos
        const accesos = await screen.findByRole('link', { name: 'Cusco, Perú' })
        expect(accesos).toHaveAttribute('href', '/destinos/cusco')
        expect(within(accesos.closest('ul')).getAllByRole('link')).toHaveLength(7)
    })
})
