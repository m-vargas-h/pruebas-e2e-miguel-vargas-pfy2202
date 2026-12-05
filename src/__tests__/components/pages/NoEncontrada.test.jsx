import { screen } from '@testing-library/react'
import AppRoutes from '../../../routes/AppRoutes'
import { renderizar } from '../../../test-utils/renderizar'

describe('Página no encontrada', () => {
    test('una ruta inexistente muestra la página 404 dentro del layout', async () => {
        renderizar(<AppRoutes />, { ruta: '/ruta-que-no-existe' })

        // La página se carga con React.lazy, por eso se espera con findBy
        expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
        // Header y Footer del Layout siguen presentes
        expect(screen.getByRole('link', { name: 'Viajes Horizonte' })).toBeInTheDocument()
        expect(screen.getByRole('combobox', { name: /simular respuesta/i })).toBeInTheDocument()
    })
})
