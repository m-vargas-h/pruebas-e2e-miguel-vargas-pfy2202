import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { graphql, http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'
import AppRoutes from '../../../routes/AppRoutes'
import { renderizar } from '../../../test-utils/renderizar'

// Se renderiza AppRoutes en /destinos/:destinoId para que useParams entregue el id, como en la app real.
// El destino llega por REST y sus vuelos y hoteles por GraphQL, ambos desde MSW.
const abrirDestino = async (id = 'cusco') => {
    renderizar(<AppRoutes />, { ruta: `/destinos/${id}` })
    return screen.findByRole('heading', { level: 2 })
}
const titulosTarjetas = () => screen.getAllByRole('article').map(t => within(t).getByRole('heading', { level: 4 }).textContent)

describe('Página DetalleDestino', () => {
    test('muestra el destino (REST) y sus vuelos (GraphQL) ordenados por precio', async () => {
        renderizar(<AppRoutes />, { ruta: '/destinos/cusco' })

        // Primero aparece el fallback de React.lazy y luego el indicador de carga del destino
        expect(await screen.findByText('Cargando destino...')).toBeInTheDocument()
        expect(await screen.findByRole('heading', { level: 2, name: 'Cusco' })).toBeInTheDocument()
        expect(screen.getByText('Antigua capital del Imperio inca y puerta de entrada a Machu Picchu.')).toBeInTheDocument()
        expect(within(screen.getByRole('navigation', { name: 'Ruta de navegación' })).getByRole('link', { name: 'Destinos' }))
            .toHaveAttribute('href', '/destinos')

        // Mientras responde la consulta GraphQL se ve el esqueleto de carga
        expect(screen.getByRole('status', { name: 'Cargando vuelos...' })).toBeInTheDocument()
        expect(await screen.findByText('3 vuelos · ordenados por precio')).toBeInTheDocument()
        expect(titulosTarjetas()).toEqual(['JetSMART', 'Sky Airline', 'LATAM'])

        const [jetsmart, sky, latam] = screen.getAllByRole('article')
        expect(within(jetsmart).getByText('Agotado')).toBeInTheDocument()
        expect(within(jetsmart).getByRole('button', { name: 'Sin disponibilidad' })).toBeDisabled()
        expect(within(sky).getByText('Quedan 3 asientos')).toBeInTheDocument()
        expect(within(latam).getByText('14 asientos disponibles')).toBeInTheDocument()
        expect(within(latam).getByText('$ 389.900')).toBeInTheDocument()
        expect(within(latam).getByText('1 escala')).toBeInTheDocument()
    })

    test('"Mostrar solo opciones con disponibilidad" oculta los vuelos agotados', async () => {
        await abrirDestino()
        await screen.findByText('3 vuelos · ordenados por precio')

        await userEvent.click(screen.getByRole('checkbox', { name: 'Mostrar solo opciones con disponibilidad' }))

        expect(screen.getByText('2 vuelos · ordenados por precio')).toBeInTheDocument()
        expect(titulosTarjetas()).toEqual(['Sky Airline', 'LATAM'])
    })

    test('la pestaña Hoteles consulta los hoteles del destino', async () => {
        await abrirDestino()
        const pestanas = within(screen.getByRole('group', { name: 'Tipo de opción de viaje' }))

        await userEvent.click(pestanas.getByRole('button', { name: 'Hoteles' }))

        expect(pestanas.getByRole('button', { name: 'Hoteles' })).toHaveAttribute('aria-pressed', 'true')
        expect(await screen.findByText('3 hoteles · ordenados por precio')).toBeInTheDocument()
        expect(titulosTarjetas()).toEqual(['Casona San Blas', 'Hotel Inti Raymi', 'Valle Sagrado Lodge'])

        const casona = screen.getAllByRole('article')[0]
        expect(within(casona).getByLabelText('3 estrellas')).toBeInTheDocument()
        expect(within(casona).getByText('Quedan 2 habitaciones')).toBeInTheDocument()
        expect(within(casona).getByText('$ 54.500')).toBeInTheDocument()
    })

    test('elegir y quitar un vuelo actualiza el resumen y el contador del menú', async () => {
        await abrirDestino()
        await screen.findByText('3 vuelos · ordenados por precio')
        const latam = screen.getAllByRole('article')[2]

        await userEvent.click(within(latam).getByRole('button', { name: 'Elegir este vuelo' }))

        const botonElegido = within(latam).getByRole('button', { name: '✓ Elegido · Quitar' })
        expect(botonElegido).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByText(/Tu viaje a Cusco:/).parentElement).toHaveTextContent('vuelo ✓ · hotel —')
        expect(screen.getByRole('link', { name: 'Ver mi viaje →' })).toHaveAttribute('href', '/mi-viaje')
        expect(screen.getByLabelText('1 opciones elegidas')).toBeInTheDocument()
        expect(JSON.parse(localStorage.getItem('plan-viaje')).vuelo.id).toBe('v-cus-1')

        await userEvent.click(botonElegido)

        expect(within(latam).getByRole('button', { name: 'Elegir este vuelo' })).toHaveAttribute('aria-pressed', 'false')
        expect(screen.queryByText(/Tu viaje a Cusco:/)).not.toBeInTheDocument()
        expect(screen.queryByLabelText(/opciones elegidas/)).not.toBeInTheDocument()
    })

    test('un destino inexistente muestra "No encontramos lo que buscas" sin opción de reintentar', async () => {
        renderizar(<AppRoutes />, { ruta: '/destinos/atlantida' })

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('No encontramos lo que buscas')
        expect(alerta).toHaveTextContent('El destino "atlantida" no existe')
        expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
        expect(within(alerta).getByRole('link', { name: 'Volver a destinos' })).toHaveAttribute('href', '/destinos')
    })

    test('si falla la API REST se puede reintentar hasta cargar el destino', async () => {
        server.use(http.get('/api/destinos/:id', () => HttpResponse.json({}, { status: 503 })))
        renderizar(<AppRoutes />, { ruta: '/destinos/roma' })

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('El servidor tuvo un problema')

        server.resetHandlers()
        await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))

        expect(await screen.findByRole('heading', { level: 2, name: 'Roma' })).toBeInTheDocument()
    })
})

describe('Errores de la API GraphQL en DetalleDestino', () => {
    // Cada caso reemplaza solo la consulta ObtenerVuelos; el destino (REST) sigue respondiendo normal
    test.each([
        ['error 500', () => HttpResponse.json({}, { status: 500 }), 'El servidor tuvo un problema'],
        ['falla de red', () => HttpResponse.error(), 'Sin conexión con el servidor'],
        ['arreglo "errors" del servidor GraphQL', () => HttpResponse.json({ errors: [{ message: 'Consulta inválida' }] }), 'Ocurrió un error inesperado'],
        ['respuesta sin "data" ni "errors"', () => HttpResponse.json({ resultado: 'estructura inesperada' }), 'Respuesta con formato inválido'],
        ['vuelos con datos incompletos', () => HttpResponse.json({ data: { vuelos: [{ __typename: 'Vuelo', id: 'x' }] } }), 'Respuesta con formato inválido'],
    ])('%s', async (_caso, respuesta, titulo) => {
        server.use(graphql.query('ObtenerVuelos', respuesta))
        await abrirDestino()

        expect(await screen.findByRole('alert')).toHaveTextContent(titulo)
    })

    test('un destino que GraphQL no reconoce informa NOT_FOUND', async () => {
        // El destino existe en REST, pero el handler GraphQL responde que no existe
        server.use(graphql.query('ObtenerVuelos', () => HttpResponse.json({
            errors: [{ message: 'El destino "cusco" no existe', extensions: { code: 'NOT_FOUND' } }],
        })))
        await abrirDestino()

        const alerta = await screen.findByRole('alert')
        expect(alerta).toHaveTextContent('No encontramos lo que buscas')
        expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    })

    test('"Reintentar" vuelve a ejecutar la consulta GraphQL', async () => {
        server.use(graphql.query('ObtenerHoteles', () => HttpResponse.json({}, { status: 500 })))
        await abrirDestino()
        await userEvent.click(screen.getByRole('button', { name: 'Hoteles' }))
        const alerta = await screen.findByRole('alert')

        server.resetHandlers()
        await userEvent.click(within(alerta).getByRole('button', { name: 'Reintentar' }))

        expect(await screen.findByText('3 hoteles · ordenados por precio')).toBeInTheDocument()
    })

    test('un destino sin vuelos muestra el mensaje de lista vacía', async () => {
        server.use(graphql.query('ObtenerVuelos', () => HttpResponse.json({ data: { vuelos: [] } })))
        await abrirDestino()

        expect(await screen.findByText('Por ahora no hay vuelos programados hacia este destino.')).toBeInTheDocument()
    })
})

describe('Página DetalleDestino: hoteles', () => {
    test('elegir un hotel lo agrega al plan y actualiza el resumen', async () => {
        await abrirDestino()
        await userEvent.click(within(screen.getByRole('group', { name: 'Tipo de opción de viaje' })).getByRole('button', { name: 'Hoteles' }))
        await screen.findByText('3 hoteles · ordenados por precio')
        const intiRaymi = screen.getAllByRole('article')[1]

        await userEvent.click(within(intiRaymi).getByRole('button', { name: 'Elegir este hotel' }))

        expect(within(intiRaymi).getByRole('button', { name: '✓ Elegido · Quitar' })).toHaveAttribute('aria-pressed', 'true')
        expect(screen.getByText(/Tu viaje a Cusco:/).parentElement).toHaveTextContent('vuelo — · hotel ✓')
        expect(JSON.parse(localStorage.getItem('plan-viaje')).hotel.id).toBe('h-cus-1')
    })

    test('"Mostrar solo opciones con disponibilidad" oculta los hoteles sin habitaciones', async () => {
        await abrirDestino()
        await userEvent.click(within(screen.getByRole('group', { name: 'Tipo de opción de viaje' })).getByRole('button', { name: 'Hoteles' }))
        await screen.findByText('3 hoteles · ordenados por precio')

        await userEvent.click(screen.getByRole('checkbox', { name: 'Mostrar solo opciones con disponibilidad' }))

        expect(screen.getByText('2 hoteles · ordenados por precio')).toBeInTheDocument()
        expect(titulosTarjetas()).toEqual(['Casona San Blas', 'Hotel Inti Raymi'])
    })
})
