import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ApolloClient, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import { ViajeProvider } from '../context/ViajeProvider'
import { clienteApollo } from '../graphql/cliente'

// Cliente Apollo nuevo en cada render: usa el mismo link que la app (endpoint /graphql y tiempo límite)
// pero con caché vacía, así una prueba no recibe los vuelos u hoteles que cargó la anterior
const crearClienteApollo = () => new ApolloClient({ link: clienteApollo.link, cache: new InMemoryCache() })

// Renderiza un componente con los mismos proveedores que App (Apollo, plan de viaje y router).
// "ruta" simula la URL inicial, igual que MemoryRouter con initialEntries en la guía.
export function renderizar(ui, { ruta = '/' } = {}) {
    return render(
        <ApolloProvider client={crearClienteApollo()}>
            <ViajeProvider>
                <MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>
            </ViajeProvider>
        </ApolloProvider>,
    )
}

// Guarda un plan de viaje en localStorage antes de renderizar (ViajeProvider lo lee al iniciar)
export function guardarPlan(plan) {
    localStorage.setItem('plan-viaje', JSON.stringify({ pasajeros: 1, noches: 7, vuelo: null, hotel: null, ...plan }))
}
