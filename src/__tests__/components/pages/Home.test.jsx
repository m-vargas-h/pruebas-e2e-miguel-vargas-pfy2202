import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import Home from '../../../components/pages/Home'
import { renderizar } from '../../../test-utils/renderizar'

// Página de inicio: accesos rápidos a los destinos obtenidos desde GET /api/destinos (MSW).
// La caché en memoria se comparte dentro de este archivo, por eso la prueba de error va primero.
describe('Página Home', () => {
    test('si falla la API muestra el error y permite reintentar', async () => {
        server.use(http.get('/api/destinos', () => HttpResponse.json({}, { status: 500 }), { once: true }))
        renderizar(<Home />)

        expect(screen.getByRole('status', { name: 'Cargando destinos' })).toBeInTheDocument()
        expect(await screen.findByRole('alert')).toHaveTextContent('El servidor tuvo un problema')

        await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

        expect(await screen.findByRole('link', { name: 'Cusco, Perú' })).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    test('muestra la presentación y un acceso rápido por cada destino', async () => {
        renderizar(<Home />)

        expect(screen.getByRole('heading', { name: 'Planifica tu próximo viaje' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/destinos')

        const cusco = await screen.findByRole('link', { name: 'Cusco, Perú' })
        expect(cusco).toHaveAttribute('href', '/destinos/cusco')
        expect(screen.getAllByRole('listitem')).toHaveLength(7)
    })

    test('al pasar el mouse por un acceso rápido no se repite la petición del destino ya guardado', async () => {
        renderizar(<Home />)
        const roma = await screen.findByRole('link', { name: 'Roma, Italia' })
        const fetchEspia = jest.spyOn(globalThis, 'fetch')

        await userEvent.hover(roma)

        // La lista guardó cada destino en caché, por eso la precarga no vuelve a pedirlo
        expect(fetchEspia).not.toHaveBeenCalled()
        fetchEspia.mockRestore()
    })
})
