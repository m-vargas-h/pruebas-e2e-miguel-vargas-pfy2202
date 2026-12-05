import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import Destinos from '../../../components/pages/Destinos'
import { renderizar } from '../../../test-utils/renderizar'

// La caché REST de la app se mantiene entre las pruebas de este archivo (igual que al navegar):
// la primera prueba pide los destinos a MSW y las siguientes los leen de la caché
const tarjetas = () => screen.getAllByRole('article')
const nombresVisibles = () => tarjetas().map(tarjeta => within(tarjeta).getByRole('heading', { level: 3 }).textContent)

describe('Página Destinos (API REST)', () => {
    test('muestra el estado de carga y luego las tarjetas de los destinos', async () => {
        renderizar(<Destinos />)

        expect(screen.getByRole('status', { name: 'Cargando destinos...' })).toBeInTheDocument()
        expect(await screen.findByText('7 destinos encontrados')).toBeInTheDocument()
        expect(screen.queryByRole('status', { name: 'Cargando destinos...' })).not.toBeInTheDocument()

        expect(tarjetas()).toHaveLength(7)
        const cusco = tarjetas()[0]
        expect(within(cusco).getByText('Perú')).toBeInTheDocument()
        expect(within(cusco).getByText('Visita a Machu Picchu')).toBeInTheDocument()
        expect(within(cusco).getByRole('link', { name: 'Ver vuelos y hoteles' })).toHaveAttribute('href', '/destinos/cusco')
    })

    test('filtra por continente con los botones generados desde los datos', async () => {
        renderizar(<Destinos />)
        const filtro = within(await screen.findByRole('group', { name: 'Filtrar por continente' }))

        expect(filtro.getAllByRole('button').map(b => b.textContent)).toEqual(['Todos', 'América', 'Europa', 'Asia', 'África'])
        expect(filtro.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true')

        await userEvent.click(filtro.getByRole('button', { name: 'Europa' }))

        expect(filtro.getByRole('button', { name: 'Europa' })).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByText('2 destinos encontrados')).toBeInTheDocument()
        expect(nombresVisibles()).toEqual(['Roma', 'Barcelona'])
    })

    test('la búsqueda no distingue tildes ni mayúsculas y busca también por país', async () => {
        renderizar(<Destinos />)
        const buscador = await screen.findByRole('searchbox', { name: 'Buscar destino o país' })

        await userEvent.type(buscador, 'PERU')
        expect(screen.getByText('1 destino encontrado')).toBeInTheDocument()
        expect(nombresVisibles()).toEqual(['Cusco'])

        await userEvent.clear(buscador)
        await userEvent.type(buscador, 'cartagena')
        expect(nombresVisibles()).toEqual(['Cartagena de Indias'])
    })

    test('combina filtro y búsqueda, y "Limpiar filtros" vuelve a mostrar todo', async () => {
        renderizar(<Destinos />)
        const buscador = await screen.findByRole('searchbox')

        await userEvent.click(screen.getByRole('button', { name: 'Asia' }))
        await userEvent.type(buscador, 'roma')

        expect(screen.getByText('0 destinos encontrados')).toBeInTheDocument()
        expect(screen.getByText('No hay destinos que coincidan con los filtros seleccionados.')).toBeInTheDocument()

        await userEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))

        expect(buscador).toHaveValue('')
        expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true')
        expect(tarjetas()).toHaveLength(7)
    })

    test('si la actualización falla, mantiene los datos y avisa que son de respaldo', async () => {
        renderizar(<Destinos />)
        await screen.findByText('7 destinos encontrados')

        // El servidor empieza a fallar y el usuario pide actualizar
        server.use(http.get('/api/destinos', () => HttpResponse.json({}, { status: 500 })))
        await userEvent.click(screen.getByRole('button', { name: '↻ Actualizar' }))

        const aviso = await screen.findByRole('alert')
        expect(aviso).toHaveTextContent('El servidor tuvo un problema.')
        expect(aviso).toHaveTextContent(/se muestran los datos obtenidos a las/i)
        expect(tarjetas()).toHaveLength(7)

        // El servidor se recupera: al reintentar desaparece el aviso
        server.resetHandlers()
        await userEvent.click(within(aviso).getByRole('button', { name: 'Reintentar' }))
        await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
        expect(tarjetas()).toHaveLength(7)
    })
})
